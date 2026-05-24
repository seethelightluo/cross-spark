import { chatCompletion } from '../ai_service/aiClient.js'
import { buildMessages } from '../ai_service/prompts.js'
import { getMockCards } from '../ai_service/mockData.js'
import { parseJSONResponse } from '../ai_service/responseParser.js'
import { generateId } from '../common/utils/formatters.js'
import { combineDomains } from './CardCombiner.js'
import { getCardGradient, buildSubtitle, randomTemplateType } from './cardTemplates.js'

/**
 * Required fields that every generated card must contain to be valid.
 */
const REQUIRED_CARD_FIELDS = [
  'title',
  'subtitle',
  'summary',
  'crossDomainInsight',
  'tags',
  'template',
  'noveltyScore',
]

/**
 * Validates a parsed card object has all required fields and applies
 * constraints (e.g., string lengths, score ranges).
 *
 * @param {object} card - The parsed card object
 * @returns {{ valid: boolean, card: object|null }} Validation result
 */
function validateCard(card) {
  if (!card || typeof card !== 'object') {
    return { valid: false, card: null }
  }

  // Check all required fields are present and non-empty
  const missing = REQUIRED_CARD_FIELDS.filter(field => {
    const value = card[field]
    if (value === undefined || value === null) return true
    if (typeof value === 'string' && value.trim() === '') return true
    if (Array.isArray(value) && value.length === 0) return true
    return false
  })

  if (missing.length > 0) {
    console.warn(`Card validation failed — missing fields: ${missing.join(', ')}`)
    return { valid: false, card: null }
  }

  // Clamp noveltyScore to valid range
  if (typeof card.noveltyScore === 'number') {
    card.noveltyScore = Math.max(1, Math.min(10, Math.round(card.noveltyScore)))
  } else {
    card.noveltyScore = 7
  }

  // Validate template type
  const validTemplates = ['insight', 'comparison', 'timeline', 'quiz']
  if (!validTemplates.includes(card.template)) {
    card.template = 'insight'
  }

  return { valid: true, card }
}

/**
 * Enrich a raw card object with computed fields (id, gradient, timestamps, etc.)
 * that are not provided by the AI response.
 *
 * @param {object} rawCard - Card data from AI or mock source
 * @param {string} domainA - First source domain
 * @param {string} domainB - Second source domain
 * @returns {object} Fully enriched card object
 */
function enrichCard(rawCard, domainA, domainB) {
  return {
    id: rawCard.id || generateId(),
    title: rawCard.title,
    subtitle: rawCard.subtitle || buildSubtitle(domainA, domainB),
    coverGradient: rawCard.coverGradient || getCardGradient(domainA, domainB),
    summary: rawCard.summary,
    fullContent: rawCard.fullContent || '',
    crossDomainInsight: rawCard.crossDomainInsight,
    sourceDomains: [domainA, domainB],
    tags: Array.isArray(rawCard.tags) ? rawCard.tags : [],
    noveltyScore: rawCard.noveltyScore || 7,
    template: rawCard.template || 'insight',
    isViewed: false,
    createdAt: Date.now(),
    relatedCards: [],
  }
}

/**
 * Generates a single cross-domain knowledge card for a given profile and
 * domain pair. Calls the AI service with the CARD_GENERATION prompt template,
 * then parses, validates, and enriches the result.
 *
 * Falls back to mock data on any failure.
 *
 * @param {object} profile - User profile with title, description, interests
 * @param {object} domainPair - Pair object with domainA, domainB, keywordsA, keywordsB
 * @param {AbortSignal} [signal] - Optional AbortSignal for cancellation
 * @returns {Promise<object|null>} Enriched card object, or null on failure
 */
export async function generateSingleCard(profile, domainPair, signal) {
  const { domainA, domainB, keywordsA, keywordsB } = domainPair
  const profileSummary = profile.title
    ? `${profile.title}：${profile.description || ''}`
    : '通用用户'

  const vars = {
    profileSummary,
    domainA,
    domainB,
    keywordsA: (keywordsA || []).join('、'),
    keywordsB: (keywordsB || []).join('、'),
    timeContext: `当前时间：${new Date().toLocaleDateString('zh-CN')}`,
  }

  try {
    const messages = buildMessages('CARD_GENERATION', vars)
    const rawResponse = await chatCompletion(messages, { signal, maxTokens: 5000 })

    const parsed = parseJSONResponse(rawResponse)
    if (!parsed) {
      console.warn(`Failed to parse AI response for ${domainA} × ${domainB}`)
      return null
    }

    // The AI may return a single card or an object wrapping a card
    const rawCard = parsed.title ? parsed : (parsed.card || parsed.cards?.[0])
    if (!rawCard) {
      console.warn(`Unexpected AI response structure for ${domainA} × ${domainB}`)
      return null
    }

    const { valid, card } = validateCard(rawCard)
    if (!valid) {
      console.warn(`Card validation failed for ${domainA} × ${domainB}`)
      return null
    }

    return enrichCard(card, domainA, domainB)
  } catch (err) {
    if (err.name === 'AbortError') return null
    console.error(`Card generation error (${domainA} × ${domainB}):`, err)
    return null
  }
}

/**
 * Generates a batch of cross-domain knowledge cards for a user profile.
 *
 * Pipeline:
 * 1. Use CardCombiner to generate diverse domain pairs from profile interests.
 * 2. Generate cards via AI (generateSingleCard) for each pair, with concurrency.
 * 3. Validate all returned cards.
 * 4. If AI fails or returns too few cards, supplement with mock data.
 *
 * @param {object} profile - User profile with interests array
 * @param {number} [count=6] - Desired number of cards
 * @param {Array<object>} [existingCards=[]] - Already existing cards for diversity checks
 * @param {AbortSignal} [signal] - Optional AbortSignal for cancellation
 * @returns {Promise<object[]>} Array of enriched card objects
 */
export async function generateCardsForProfile(profile, count = 6, existingCards = [], signal) {
  const interests = profile?.interests || []

  if (interests.length < 2) {
    console.warn('Not enough interests to generate cross-domain cards, using mock data')
    return getMockCardsFallback(count)
  }

  // Step 1: Generate diverse domain pairs
  const domainPairs = combineDomains(interests, existingCards, { maxPairs: count * 2 })

  if (domainPairs.length === 0) {
    console.warn('No domain pairs generated, using mock data')
    return getMockCardsFallback(count)
  }

  // Step 2: Generate cards concurrently (limit concurrency to 3)
  const pairsToProcess = domainPairs.slice(0, count)
  const BATCH_SIZE = 3
  const generatedCards = []

  for (let i = 0; i < pairsToProcess.length; i += BATCH_SIZE) {
    if (signal?.aborted) break

    const batch = pairsToProcess.slice(i, i + BATCH_SIZE)
    const results = await Promise.allSettled(
      batch.map(pair => generateSingleCard(profile, pair, signal))
    )

    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        generatedCards.push(result.value)
      }
    }

    // Stop early if we have enough cards
    if (generatedCards.length >= count) break
  }

  // Step 3: Supplement with mock cards if AI didn't produce enough
  if (generatedCards.length < count) {
    const mockCards = getMockCardsFallback(count - generatedCards.length)
    generatedCards.push(...mockCards)
  }

  // Step 4: Set up related card references
  const finalCards = generatedCards.slice(0, count)
  for (let i = 0; i < finalCards.length; i++) {
    finalCards[i].relatedCards = finalCards
      .filter((_, j) => j !== i)
      .slice(0, 3)
      .map(c => c.id)
  }

  return finalCards
}

/**
 * Returns mock card data as a fallback when AI generation is unavailable.
 * Wraps getMockCards from the mock data module and enriches the results.
 *
 * @param {number} count - Number of mock cards to return
 * @returns {object[]} Array of mock card objects
 */
function getMockCardsFallback(count) {
  const mockCards = getMockCards()
  return mockCards.slice(0, Math.min(count, mockCards.length))
}
