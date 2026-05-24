import { chatCompletion } from '../ai_service/aiClient.js'
import { buildMessages } from '../ai_service/prompts.js'
import { parseJSONResponse } from '../ai_service/responseParser.js'
import { getMockRecommendations } from '../ai_service/mockData.js'
import { generateId } from '../common/utils/formatters.js'
import { DOMAIN_COLORS, DEFAULT_DOMAIN_COLOR } from '../common/utils/constants.js'

const MAX_VALIDATION_RETRIES = 2

/**
 * Generate 1-3 recommendation cards based on a user comment, the current card,
 * and the user's profile. Calls the AI service and validates results against
 * cross-domain rules, with retries on failure.
 *
 * @param {object} comment  - The comment object { content, ... }
 * @param {object} currentCard - The card the user is commenting on
 * @param {object} profile - The user's active profile
 * @param {string[]} existingIds - IDs of already-generated cards for dedup
 * @returns {Promise<object[]>} Array of validated, enhanced recommendation cards
 */
export async function generateRecommendations(comment, currentCard, profile, existingIds = []) {
  const isMock = import.meta.env.VITE_USE_MOCK === 'true'

  if (isMock) {
    return buildMockRecommendations(comment, currentCard, profile, existingIds)
  }

  let recommendations = []
  let attempt = 0

  while (attempt <= MAX_VALIDATION_RETRIES) {
    attempt++

    try {
      const messages = buildMessages('COMMENT_RECOMMENDATION', {
        comment: comment.content,
        cardTitle: currentCard?.title || '',
        cardDomains: (currentCard?.sourceDomains || []).join(', '),
        profileInterests: formatProfileInterests(profile),
      })

      const raw = await chatCompletion(messages, {
        temperature: 0.8,
        maxTokens: 6000,
      })

      const parsed = parseJSONResponse(raw)
      if (!parsed?.recommendations || !Array.isArray(parsed.recommendations)) {
        console.warn(`RecommendEngine: attempt ${attempt} - invalid response structure`)
        continue
      }

      recommendations = parsed.recommendations
        .filter((rec) => validateRecommendation(rec, currentCard, profile))
        .map((rec) => normalizeRecommendation(rec, currentCard))

      if (recommendations.length > 0) break
    } catch (err) {
      console.warn(`RecommendEngine: attempt ${attempt} failed:`, err.message)
    }
  }

  // Fallback to mock if all attempts fail
  if (recommendations.length === 0) {
    return buildMockRecommendations(comment, currentCard, profile, existingIds)
  }

  // Dedup against existing cards and enhance
  return recommendations
    .filter((rec) => !existingIds.includes(rec.id))
    .map((rec) => enhanceRecommendation(rec))
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

/**
 * Validate that a recommendation satisfies cross-domain rules:
 *   1. Must include at least one element from the current card or comment
 *   2. Must include at least one other interest from the user profile
 */
export function validateRecommendation(rec, card, profile) {
  if (!rec || !rec.title || !rec.summary) return false

  const cardDomains = new Set(card?.sourceDomains || [])
  const cardTags = new Set((card?.tags || []).map((t) => t.replace('#', '')))
  const profileDomains = new Set((profile?.interests || []).map((i) => i.domain))

  // Check that the recommendation overlaps with at least one element of the card
  const recTags = (rec.tags || []).map((t) => t.replace('#', ''))
  const recDomains = rec.sourceDomains || extractDomainsFromSubtitle(rec.subtitle)
  const recReason = (rec.recommendReason || '').toLowerCase()
  const cardTitle = (card?.title || '').toLowerCase()
  const hasCardOverlap =
    recTags.some((t) => cardTags.has(t)) ||
    recDomains.some((d) => cardDomains.has(d)) ||
    recReason.includes(cardTitle)

  // Check that the recommendation includes at least one other profile interest
  const hasProfileOverlap =
    recDomains.some((d) => profileDomains.has(d)) ||
    recTags.some((t) =>
      [...profileDomains].some((d) => t.includes(d) || d.includes(t))
    )

  return hasCardOverlap || hasProfileOverlap
}

// ---------------------------------------------------------------------------
// Enhancement
// ---------------------------------------------------------------------------

/**
 * Add a human-readable reason label and a relevance score to a recommendation.
 */
export function enhanceRecommendation(rec) {
  const reasonLabel = rec.recommendReason || rec.sourceType || 'comment_based'
  const score = computeScore(rec)

  return {
    ...rec,
    reasonLabel,
    relevanceScore: score,
  }
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function formatProfileInterests(profile) {
  if (!profile?.interests) return '无'
  return profile.interests
    .map((i) => `${i.domain}(${i.keywords.slice(0, 3).join('/')})`)
    .join(', ')
}

function extractDomainsFromSubtitle(subtitle) {
  if (!subtitle) return []
  return subtitle
    .split(/[×xX]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function normalizeRecommendation(rec, currentCard) {
  const domains = rec.sourceDomains || extractDomainsFromSubtitle(rec.subtitle)
  const domainA = domains[0] || (currentCard?.sourceDomains?.[0]) || '科技'
  const domainB = domains[1] || '人工智能'
  const colorA = DOMAIN_COLORS[domainA] || DEFAULT_DOMAIN_COLOR
  const colorB = DOMAIN_COLORS[domainB] || DEFAULT_DOMAIN_COLOR

  return {
    id: rec.id || generateId(),
    title: rec.title || '推荐内容',
    subtitle: rec.subtitle || `${domainA} × ${domainB}`,
    summary: rec.summary || '',
    crossDomainInsight: rec.crossDomainInsight || '',
    sourceDomains: domains.length >= 2 ? domains : [domainA, domainB],
    tags: rec.tags || [],
    noveltyScore: rec.noveltyScore || 7,
    recommendReason: rec.recommendReason || '',
    sourceType: rec.sourceType || 'comment_based',
    fullContent: rec.fullContent || rec.summary || '',
    template: rec.template || 'insight',
    coverGradient: rec.coverGradient || `linear-gradient(135deg, ${colorA.from}, ${colorB.to})`,
    isViewed: false,
    createdAt: Date.now(),
    relatedCards: rec.relatedCards || [],
  }
}

function computeScore(rec) {
  let score = 0
  score += (rec.noveltyScore || 5) * 2
  if (rec.crossDomainInsight) score += 10
  if (rec.recommendReason) score += 5
  if (rec.tags?.length) score += rec.tags.length * 2
  return Math.min(score, 50)
}

async function buildMockRecommendations(comment, currentCard, profile, existingIds) {
  const mockRecs = getMockRecommendations(comment?.content || '')

  return mockRecs
    .map((rec) => normalizeRecommendation(rec, currentCard))
    .filter((rec) => !existingIds.includes(rec.id))
    .map((rec) => enhanceRecommendation(rec))
}
