import { DOMAIN_COLORS, DEFAULT_DOMAIN_COLOR } from '../common/utils/constants.js'

/**
 * Card template definitions for different content types.
 * Each template defines the layout style, icon, and default structure
 * used when rendering cross-domain knowledge cards.
 */
export const CARD_TEMPLATES = {
  insight: {
    type: 'insight',
    label: '洞察',
    icon: 'lightbulb',
    description: '跨域洞察卡片，揭示两个领域之间的深层联系',
    defaultFields: {
      title: '',
      subtitle: '',
      summary: '',
      fullContent: '',
      crossDomainInsight: '',
      tags: [],
      noveltyScore: 7,
    },
  },
  comparison: {
    type: 'comparison',
    label: '对比',
    icon: 'compare',
    description: '对比分析卡片，展示两个领域的相似性与差异',
    defaultFields: {
      title: '',
      subtitle: '',
      summary: '',
      fullContent: '',
      crossDomainInsight: '',
      tags: [],
      noveltyScore: 7,
    },
  },
  timeline: {
    type: 'timeline',
    label: '时间线',
    icon: 'timeline',
    description: '时间线卡片，追踪跨领域事件的发展脉络',
    defaultFields: {
      title: '',
      subtitle: '',
      summary: '',
      fullContent: '',
      crossDomainInsight: '',
      tags: [],
      noveltyScore: 7,
    },
  },
  quiz: {
    type: 'quiz',
    label: '问答',
    icon: 'quiz',
    description: '互动问答卡片，通过问题引导跨域思考',
    defaultFields: {
      title: '',
      subtitle: '',
      summary: '',
      fullContent: '',
      crossDomainInsight: '',
      tags: [],
      noveltyScore: 7,
    },
  },
}

/**
 * Domain-to-emoji mapping for visual card decoration.
 */
const DOMAIN_EMOJIS = {
  '人工智能': '🤖',
  '芯片': '💎',
  '游戏': '🎮',
  '金融': '💰',
  '音乐': '🎵',
  '电影': '🎬',
  '美食': '🍜',
  '旅行': '✈️',
  '体育': '⚽',
  '科学': '🔬',
  '历史': '📜',
  '设计': '🎨',
  '编程': '💻',
  '股票': '📈',
  '摄影': '📷',
  '文学': '📚',
  '哲学': '🤔',
  '心理学': '🧠',
  '建筑': '🏛️',
  '太空探索': '🚀',
  '时事': '📰',
  '文化': '🎭',
  '艺术': '🖼️',
  '教育': '🎓',
  '健康': '❤️',
  '科技': '⚡',
  '加密货币': '🪙',
  '上海': '🏙️',
  '半导体': '🔧',
  '航天': '🛸',
}

const DEFAULT_EMOJI = '✨'

/**
 * Returns an emoji for a given domain name.
 *
 * @param {string} domain - The domain name (e.g., '人工智能')
 * @returns {string} The corresponding emoji
 */
export function getCardEmoji(domain) {
  return DOMAIN_EMOJIS[domain] || DEFAULT_EMOJI
}

/**
 * Generates a CSS gradient string from two domain names by looking up
 * their respective colors from DOMAIN_COLORS.
 *
 * @param {string} domainA - First domain name
 * @param {string} domainB - Second domain name
 * @returns {string} CSS linear-gradient string
 */
export function getCardGradient(domainA, domainB) {
  const colorA = DOMAIN_COLORS[domainA] || DEFAULT_DOMAIN_COLOR
  const colorB = DOMAIN_COLORS[domainB] || DEFAULT_DOMAIN_COLOR
  return `linear-gradient(135deg, ${colorA.from}, ${colorB.to})`
}

/**
 * Returns the template configuration for a given card type.
 * Falls back to the 'insight' template for unknown types.
 *
 * @param {string} templateType - One of 'insight', 'comparison', 'timeline', 'quiz'
 * @returns {object} The template configuration object
 */
export function getTemplate(templateType) {
  return CARD_TEMPLATES[templateType] || CARD_TEMPLATES.insight
}

/**
 * Builds a subtitle string from two domain names in the "A x B" format.
 *
 * @param {string} domainA - First domain name
 * @param {string} domainB - Second domain name
 * @returns {string} Formatted subtitle like "AI × 芯片产业"
 */
export function buildSubtitle(domainA, domainB) {
  return `${domainA} × ${domainB}`
}

/**
 * Returns all available template types as an array.
 *
 * @returns {string[]} Array of template type keys
 */
export function getTemplateTypes() {
  return Object.keys(CARD_TEMPLATES)
}

/**
 * Randomly selects a card template type, weighted toward 'insight'.
 *
 * @returns {string} A template type key
 */
export function randomTemplateType() {
  const weights = { insight: 4, comparison: 2, timeline: 2, quiz: 1 }
  const entries = Object.entries(weights)
  const total = entries.reduce((sum, [, w]) => sum + w, 0)
  let roll = Math.random() * total
  for (const [type, weight] of entries) {
    roll -= weight
    if (roll <= 0) return type
  }
  return 'insight'
}
