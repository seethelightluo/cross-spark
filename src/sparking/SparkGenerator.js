import { chatCompletion } from '../ai_service/aiClient.js'
import { buildMessages } from '../ai_service/prompts.js'
import { parseJSONResponse } from '../ai_service/responseParser.js'
import { getMockSpark } from '../ai_service/mockData.js'
import { generateId, shuffleArray } from '../common/utils/formatters.js'
import { PRESET_SPARK_CARDS } from '../../spark_cards_output.js'

/**
 * PRESET_SPARKS: A curated pool of 25 classic cross-domain inspiration sparks.
 * Each spark includes a content line, source attribution, type classification,
 * domain tag, and a cardSeed used to generate a full card when the user taps.
 */
export const PRESET_SPARKS = [
  { sparkIndex: 0, content: '简单是终极的复杂。', source: '达芬奇', type: 'quote', domain: '艺术', cardSeed: '达芬奇的极简设计哲学如何影响了现代产品设计' },
  { sparkIndex: 1, content: '不要温和地走进那个良夜。', source: '狄兰·托马斯', type: 'quote', domain: '文学', cardSeed: '诗歌中的抗争精神与现代人面对AI变革的态度' },
  { sparkIndex: 2, content: 'Think Different.', source: 'Apple', type: 'company', domain: '科技', cardSeed: '苹果的创新哲学与芯片设计的极简主义' },
  { sparkIndex: 3, content: '万物皆有裂痕，那是光照进来的地方。', source: '莱昂纳德·科恩', type: 'quote', domain: '音乐', cardSeed: '科恩的音乐哲学与芯片缺陷检测技术的对比' },
  { sparkIndex: 4, content: '这里的每一块石头都在讲述时间的故事。', source: '长城·八达岭', type: 'landmark', domain: '历史', cardSeed: '长城的建筑智慧与现代芯片封装技术的联系' },
  { sparkIndex: 5, content: '一滴墨水可以引发百万人的思考。', source: '拜伦', type: 'quote', domain: '文学', cardSeed: '文字的力量与AI生成内容的传播机制' },
  { sparkIndex: 6, content: '做宇宙中的一道涟漪。', source: 'SpaceX', type: 'company', domain: '航天', cardSeed: 'SpaceX的宇宙观与芯片制造的微观世界' },
  { sparkIndex: 7, content: 'Stay hungry, stay foolish.', source: 'Steve Jobs', type: 'quote', domain: '科技', cardSeed: '乔布斯的求知欲与跨学科学习的价值' },
  { sparkIndex: 8, content: '上帝不掷骰子。', source: '爱因斯坦', type: 'science', domain: '物理学', cardSeed: '量子力学的不确定性原理与AI的概率推理' },
  { sparkIndex: 9, content: '音乐是数学的回声。', source: '毕达哥拉斯', type: 'art', domain: '数学', cardSeed: '音乐与数学的深层联系及算法作曲的兴起' },
  { sparkIndex: 10, content: '侘寂：不完美中的完美。', source: '日本美学', type: 'culture', domain: '设计', cardSeed: '侘寂美学与芯片缺陷容忍设计理念' },
  { sparkIndex: 11, content: '所有的模型都是错的，但有些是有用的。', source: 'George Box', type: 'science', domain: '统计学', cardSeed: '统计模型与AI大模型的可靠性分析' },
  { sparkIndex: 12, content: '一粒沙中见世界。', source: '威廉·布莱克', type: 'quote', domain: '文学', cardSeed: '从一粒沙到芯片晶圆的微观宇宙' },
  { sparkIndex: 13, content: 'Move fast and break things.', source: 'Meta (早期)', type: 'company', domain: '科技', cardSeed: '快速迭代理念在芯片设计中的应用与反思' },
  { sparkIndex: 14, content: '想象力比知识更重要。', source: '爱因斯坦', type: 'quote', domain: '物理学', cardSeed: '想象力在跨域创新中的核心作用' },
  { sparkIndex: 15, content: '真正的发现之旅不在于寻找新风景，而在于拥有新的眼光。', source: '普鲁斯特', type: 'quote', domain: '文学', cardSeed: '用新视角看待熟悉领域的创新方法论' },
  { sparkIndex: 16, content: '任何足够先进的技术都与魔法无异。', source: 'Arthur C. Clarke', type: 'quote', domain: '科幻', cardSeed: 'AI技术的魔法感与公众认知偏差分析' },
  { sparkIndex: 17, content: '少即是多。', source: '密斯·凡·德·罗', type: 'quote', domain: '建筑', cardSeed: '极简主义建筑设计与芯片电路优化的共通逻辑' },
  { sparkIndex: 18, content: '这里曾是中国近代工业的起点。', source: '上海·杨浦滨江', type: 'landmark', domain: '工业', cardSeed: '上海工业遗产与张江科技园区的百年传承' },
  { sparkIndex: 19, content: '人类的伟大在于犯错的能力。', source: '奥斯卡·王尔德', type: 'quote', domain: '文学', cardSeed: '错误在创新过程中的价值——从试错到进化' },
  { sparkIndex: 20, content: '我们不是因为看到才相信，而是因为相信才看到。', source: '圣埃克苏佩里', type: 'quote', domain: '哲学', cardSeed: '信念驱动的创新与科技突破的心理机制' },
  { sparkIndex: 21, content: '代码是写给人看的，附带能被机器执行。', source: 'Harold Abelson', type: 'science', domain: '编程', cardSeed: '代码美学与设计哲学的跨域共通性' },
  { sparkIndex: 22, content: '对称性是美的第一法则。', source: '古希腊美学', type: 'culture', domain: '艺术', cardSeed: '对称性原理从古希腊到现代物理学的演变' },
  { sparkIndex: 23, content: '这座城市不睡觉。', source: '纽约·时代广场', type: 'landmark', domain: '文化', cardSeed: '不夜城文化与AI全天候运算的隐喻联系' },
  { sparkIndex: 24, content: '知识是唯一不会因分享而减少的财富。', source: '爱尔兰谚语', type: 'culture', domain: '教育', cardSeed: '开源运动与知识共享经济对创新的推动' },
]

const VALID_TYPES = new Set(['quote', 'company', 'landmark', 'object', 'history', 'science', 'art', 'culture'])

/**
 * Selects a target domain from the user's profile interests that does NOT
 * overlap with currentDomains. Falls back to a random domain from a global
 * pool if all profile domains overlap.
 */
function selectTargetDomain(currentDomains, profile) {
  const currentSet = new Set(currentDomains || [])
  const profileDomains = (profile?.interests || []).map(i => i.domain)
  const available = profileDomains.filter(d => !currentSet.has(d))

  if (available.length > 0) {
    return available[Math.floor(Math.random() * available.length)]
  }

  // All profile domains overlap — pick from global domains
  const globalDomains = [
    '哲学', '文学', '音乐', '艺术', '建筑', '历史', '心理学',
    '物理学', '数学', '统计学', '航天', '教育', '文化', '科幻',
  ]
  const fallbackPool = globalDomains.filter(d => !currentSet.has(d))
  if (fallbackPool.length > 0) {
    return fallbackPool[Math.floor(Math.random() * fallbackPool.length)]
  }
  return globalDomains[Math.floor(Math.random() * globalDomains.length)]
}

/**
 * Validates that a spark's domain does not overlap with currentDomains
 * and that required fields are present and correctly typed.
 */
export function validateCrossDomain(spark, currentDomains) {
  if (!spark || typeof spark !== 'object') return false

  const required = ['content', 'source', 'type', 'domain', 'cardSeed']
  for (const field of required) {
    if (!spark[field] || typeof spark[field] !== 'string') return false
  }

  if (!VALID_TYPES.has(spark.type)) return false

  // Cross-domain check: spark domain must not appear in current card domains
  const currentSet = new Set(currentDomains || [])
  if (currentSet.has(spark.domain)) return false

  return true
}

/**
 * Generates a single cross-domain spark via AI.
 * Falls back to mock data if AI fails or validation fails.
 *
 * @param {string[]} currentDomains - Domains of the current card
 * @param {object} profile - Active user profile
 * @returns {Promise<object>} A normalized Spark object
 */
export async function generateCrossDomainSpark(currentDomains, profile) {
  const targetDomain = selectTargetDomain(currentDomains, profile)
  const currentDomainsStr = (currentDomains || []).join('、')

  try {
    const messages = buildMessages('SPARK_GENERATION', {
      currentDomains: currentDomainsStr,
      targetDomain,
    })

    const responseText = await chatCompletion(messages, {
      temperature: 0.9,
      maxTokens: 3000,
    })

    const parsed = parseJSONResponse(responseText)

    if (parsed && validateCrossDomain(parsed, currentDomains)) {
      return normalizeSpark(parsed, null)
    }

    console.warn('AI spark validation failed, retrying with different target domain')
    // One retry with a different target domain
    const retryTarget = selectTargetDomain(
      [...(currentDomains || []), targetDomain],
      profile
    )
    const retryMessages = buildMessages('SPARK_GENERATION', {
      currentDomains: currentDomainsStr,
      targetDomain: retryTarget,
    })
    const retryText = await chatCompletion(retryMessages, {
      temperature: 0.9,
      maxTokens: 3000,
    })
    const retryParsed = parseJSONResponse(retryText)

    if (retryParsed && validateCrossDomain(retryParsed, currentDomains)) {
      return normalizeSpark(retryParsed, null)
    }

    console.warn('AI spark retry also failed, falling back to mock')
  } catch (err) {
    console.warn('AI spark generation failed, falling back to mock:', err.message)
  }

  // Fallback: use mock data
  const mockData = getMockSpark(currentDomains)
  return normalizeSpark(mockData, null)
}

/**
 * Normalizes a raw spark object into the standard Spark shape.
 */
function normalizeSpark(raw, generatedFrom) {
  return {
    id: raw.id || generateId(),
    content: raw.content || '',
    source: raw.source || '未知来源',
    type: VALID_TYPES.has(raw.type) ? raw.type : 'quote',
    domain: raw.domain || '未分类',
    cardSeed: raw.cardSeed || '',
    isPreset: raw.isPreset === true,
    generatedFrom: generatedFrom || raw.generatedFrom || null,
    viewedAt: raw.viewedAt || null,
  }
}

/**
 * Pre-generates a batch of sparks for the queue so that
 * the next spark is always instantly available.
 *
 * @param {string[]} currentDomains - Current card domains
 * @param {object} profile - Active user profile
 * @param {number} count - Number of sparks to generate (default 3)
 * @returns {Promise<object[]>} Array of normalized Sparks
 */
export async function pregenerateSparks(currentDomains, profile, count = 3) {
  const sparks = []
  for (let i = 0; i < count; i++) {
    try {
      const spark = await generateCrossDomainSpark(currentDomains, profile)
      sparks.push(spark)
    } catch (err) {
      console.warn(`Failed to pregenerate spark ${i + 1}/${count}:`, err.message)
    }
  }
  return sparks
}

/**
 * Converts a spark into a full card by using the card generation pipeline.
 * Uses the spark's cardSeed as the topic and pairs the spark's domain with
 * a domain from the user's profile to create a cross-domain card.
 *
 * @param {object} spark - The spark to convert
 * @param {object} profile - Active user profile for domain pairing
 * @returns {Promise<object|null>} A fully generated card object, or null on failure
 */
export async function sparkToCard(spark, profile) {
  if (!spark || !spark.cardSeed) return null

  // For preset sparks, return the pre-generated card directly (no AI call)
  if (spark.isPreset && spark.sparkIndex != null) {
    const preset = PRESET_SPARK_CARDS.find(c => c.sparkIndex === spark.sparkIndex)
    if (preset) {
      return {
        ...preset,
        isViewed: false,
        createdAt: Date.now(),
        relatedCards: [],
        generatedFromSpark: spark.id,
        coverGradient: `linear-gradient(135deg, ${getDomainColor(preset.sourceDomains?.[0] || spark.domain)}, ${getDomainColor(preset.sourceDomains?.[1] || '科技')})`,
      }
    }
  }

  // For AI-generated sparks, call the API to generate a card
  // Pick a profile domain different from the spark's domain for cross-domain pairing
  const profileDomains = (profile?.interests || []).map(i => i.domain)
  const profileKeywords = (profile?.interests || []).flatMap(i => i.keywords || [])
  const pairedDomain = profileDomains.find(d => d !== spark.domain) || profileDomains[0] || '科技'
  const pairedInterest = (profile?.interests || []).find(i => i.domain === pairedDomain)
  const pairedKeywords = (pairedInterest?.keywords || []).join('、')

  try {
    const messages = buildMessages('CARD_GENERATION', {
      profileSummary: profile?.description || '跨域探索者',
      domainA: spark.domain,
      keywordsA: spark.cardSeed,
      domainB: pairedDomain,
      keywordsB: pairedKeywords || '前沿趋势',
      timeContext: '',
    })

    const responseText = await chatCompletion(messages, {
      temperature: 0.85,
      maxTokens: 2000,
    })

    const parsed = parseJSONResponse(responseText)
    if (parsed && parsed.title) {
      return {
        id: generateId(),
        title: parsed.title,
        subtitle: parsed.subtitle || `${spark.domain} × ${pairedDomain}`,
        summary: parsed.summary || '',
        fullContent: parsed.fullContent || '',
        crossDomainInsight: parsed.crossDomainInsight || '',
        sourceDomains: [spark.domain, pairedDomain],
        tags: parsed.tags || [],
        noveltyScore: parsed.noveltyScore || 7,
        template: parsed.template || 'insight',
        coverGradient: `linear-gradient(135deg, ${getDomainColor(spark.domain)}, ${getDomainColor(pairedDomain)})`,
        isViewed: false,
        createdAt: Date.now(),
        relatedCards: [],
        generatedFromSpark: spark.id,
      }
    }

    console.warn('AI card generation from spark returned invalid data')
  } catch (err) {
    console.warn('AI card generation from spark failed:', err.message)
  }

  // Fallback: create a minimal card from the spark data
  return {
    id: generateId(),
    title: spark.content,
    subtitle: `${spark.domain} × ${pairedDomain}`,
    summary: spark.cardSeed,
    fullContent: `## ${spark.content}\n\n> ${spark.source}\n\n${spark.cardSeed}`,
    crossDomainInsight: spark.cardSeed,
    sourceDomains: [spark.domain, pairedDomain],
    tags: [`#${spark.domain}`, `#${spark.type}`, '#灵感火花'],
    noveltyScore: 8,
    template: 'insight',
    coverGradient: `linear-gradient(135deg, ${getDomainColor(spark.domain)}, ${getDomainColor(pairedDomain)})`,
    isViewed: false,
    createdAt: Date.now(),
    relatedCards: [],
    generatedFromSpark: spark.id,
  }
}

/**
 * Returns a default color for a domain for gradient generation.
 */
function getDomainColor(domain) {
  const colorMap = {
    '人工智能': '#a855f7',
    '芯片': '#3b82f6',
    '游戏': '#10b981',
    '金融': '#f59e0b',
    '音乐': '#ec4899',
    '电影': '#8b5cf6',
    '美食': '#f97316',
    '旅行': '#06b6d4',
    '体育': '#22c55e',
    '科学': '#6366f1',
    '历史': '#d97706',
    '设计': '#ec4899',
    '编程': '#14b8a6',
    '摄影': '#f43f5e',
    '文学': '#a855f7',
    '哲学': '#6366f1',
    '心理学': '#ec4899',
    '建筑': '#78716c',
    '太空探索': '#1d4ed8',
    '航天': '#1d4ed8',
    '时事': '#ef4444',
    '文化': '#d97706',
    '艺术': '#ec4899',
    '教育': '#3b82f6',
    '科技': '#6366f1',
    '物理学': '#6366f1',
    '数学': '#3b82f6',
    '统计学': '#14b8a6',
    '科幻': '#8b5cf6',
    '工业': '#78716c',
  }
  return colorMap[domain] || '#6366f1'
}

/**
 * Returns a shuffled copy of PRESET_SPARKS with IDs and isPreset flag set.
 * Used to initialize the spark pool at app startup.
 */
export function getShuffledPresets() {
  return shuffleArray(
    PRESET_SPARKS.map(s => ({
      ...s,
      id: generateId(),
      isPreset: true,
      generatedFrom: null,
      viewedAt: null,
    }))
  )
}
