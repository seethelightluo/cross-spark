import { chatCompletion } from '../ai_service/aiClient.js'
import { buildMessages } from '../ai_service/prompts.js'
import { parseJSONResponse } from '../ai_service/responseParser.js'
import { getMockProfiles } from '../ai_service/mockData.js'
import { generateId } from '../common/utils/formatters.js'

function normalizeProfile(raw, index) {
  const strategyNames = ['广度型', '深度型', '跨界型']
  return {
    id: generateId(),
    title: raw.title || `画像 ${String.fromCharCode(65 + index)}`,
    description: raw.description || '',
    explorationIndex: typeof raw.explorationIndex === 'number'
      ? Math.max(0, Math.min(100, raw.explorationIndex))
      : 50 + index * 15,
    interests: (raw.interests || []).map(interest => ({
      domain: interest.domain || '未分类',
      keywords: Array.isArray(interest.keywords) ? interest.keywords : [],
      weight: typeof interest.weight === 'number'
        ? Math.max(0, Math.min(1, interest.weight))
        : 0.5,
    })),
    strategy: strategyNames[index] || '广度型',
    generatedAt: Date.now(),
  }
}

function validateProfiles(data) {
  if (!data || !Array.isArray(data.profiles)) return false
  return data.profiles.length >= 1 && data.profiles.every(p =>
    typeof p.title === 'string' && p.title.length > 0
  )
}

export async function generateProfilesForUser(interests) {
  const interestsStr = Array.isArray(interests) ? interests.join('、') : String(interests)

  try {
    const messages = buildMessages('PROFILE_GENERATION', { interests: interestsStr })
    const responseText = await chatCompletion(messages, {
      temperature: 0.8,
      maxTokens: 4000,
    })

    const parsed = parseJSONResponse(responseText)

    if (validateProfiles(parsed)) {
      return parsed.profiles.slice(0, 3).map((raw, i) => normalizeProfile(raw, i))
    }

    console.warn('AI response validation failed, falling back to mock profiles')
  } catch (err) {
    console.warn('AI profile generation failed, falling back to mock profiles:', err.message)
  }

  return getMockProfiles()
}
