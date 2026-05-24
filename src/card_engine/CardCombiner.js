import { shuffleArray } from '../common/utils/formatters.js'

/**
 * CardCombiner provides algorithms for generating and ranking cross-domain
 * interest pairs. The core idea is to combine interests from a user profile
 * into pairs that maximize novelty (cross-domain distance) while maintaining
 * diversity across the generated set.
 *
 * Cross-domain distance is a heuristic score: pairs from domains that are
 * semantically farther apart (e.g., "音乐" + "芯片") are ranked higher than
 * closely related domains (e.g., "人工智能" + "编程").
 */

/**
 * Semantic category groups used to compute cross-domain distance.
 * Domains within the same group have lower distance; domains across groups
 * have higher distance.
 */
const DOMAIN_GROUPS = [
  ['人工智能', '编程', '芯片', '科技', '科学', '太空探索', '半导体', '航天'],
  ['金融', '股票', '加密货币'],
  ['游戏', '电影', '音乐', '摄影', '设计', '艺术'],
  ['美食', '旅行', '建筑', '文化', '上海'],
  ['体育', '健康'],
  ['历史', '哲学', '心理学', '文学', '教育'],
  ['时事'],
]

/**
 * Computes a numeric "distance" between two domains based on category groups.
 * Domains in the same group -> distance 0.
 * Domains in adjacent groups -> distance 1.
 * Otherwise -> distance 2.
 *
 * @param {string} domainA - First domain name
 * @param {string} domainB - Second domain name
 * @returns {number} Distance value (0 = same group, higher = farther apart)
 */
function computeDomainDistance(domainA, domainB) {
  if (domainA === domainB) return 0

  let indexA = -1
  let indexB = -1
  for (let i = 0; i < DOMAIN_GROUPS.length; i++) {
    if (DOMAIN_GROUPS[i].includes(domainA)) indexA = i
    if (DOMAIN_GROUPS[i].includes(domainB)) indexB = i
  }

  if (indexA === -1 || indexB === -1) return 2
  if (indexA === indexB) return 0
  return Math.min(Math.abs(indexA - indexB), 3)
}

/**
 * Generates all possible unique unordered pairs from a list of interests.
 * Each interest should be an object with at least `domain` and `keywords`.
 *
 * @param {Array<{domain: string, keywords: string[], weight?: number}>} interests
 * @returns {Array<{domainA: string, domainB: string, keywordsA: string[], keywordsB: string[], weightA: number, weightB: number, distance: number}>}
 */
export function generateDomainPairs(interests) {
  if (!interests || interests.length < 2) return []

  const pairs = []
  for (let i = 0; i < interests.length; i++) {
    for (let j = i + 1; j < interests.length; j++) {
      const a = interests[i]
      const b = interests[j]
      pairs.push({
        domainA: a.domain,
        domainB: b.domain,
        keywordsA: a.keywords || [],
        keywordsB: b.keywords || [],
        weightA: a.weight ?? 0.5,
        weightB: b.weight ?? 0.5,
        distance: computeDomainDistance(a.domain, b.domain),
      })
    }
  }

  return pairs
}

/**
 * Sorts domain pairs by novelty score in descending order.
 * Novelty is a combination of cross-domain distance and the combined weight
 * of both interests. Higher distance and moderate weights yield higher novelty.
 *
 * @param {Array<object>} pairs - Domain pairs from generateDomainPairs
 * @returns {Array<object>} Sorted pairs (most novel first)
 */
export function sortByNovelty(pairs) {
  if (!pairs || pairs.length === 0) return []

  return [...pairs].sort((a, b) => {
    // Novelty score: emphasize distance (cross-domain novelty)
    // while giving a small boost to pairs with balanced weights
    const noveltyA = a.distance * 3 + (1 - Math.abs(a.weightA - a.weightB))
    const noveltyB = b.distance * 3 + (1 - Math.abs(b.weightB - b.weightB))
    return noveltyB - noveltyA
  })
}

/**
 * Filters and selects pairs to ensure domain diversity across the card set.
 * Prevents any single domain from appearing too many times in the selected pairs.
 *
 * @param {Array<object>} pairs - Sorted domain pairs
 * @param {Array<object>} existingCards - Already generated cards (each has sourceDomains array)
 * @param {object} [options] - Configuration options
 * @param {number} [options.maxPerDomain=2] - Max times a domain can appear in results
 * @param {number} [options.maxPairs=10] - Maximum number of pairs to return
 * @returns {Array<object>} Diverse subset of pairs
 */
export function ensureDiversity(pairs, existingCards = [], options = {}) {
  const { maxPerDomain = 2, maxPairs = 10 } = options
  if (!pairs || pairs.length === 0) return []

  // Count domain appearances in existing cards
  const domainCounts = new Map()
  for (const card of existingCards) {
    const domains = card.sourceDomains || []
    for (const d of domains) {
      domainCounts.set(d, (domainCounts.get(d) || 0) + 1)
    }
  }

  const selected = []
  for (const pair of pairs) {
    if (selected.length >= maxPairs) break

    const countA = domainCounts.get(pair.domainA) || 0
    const countB = domainCounts.get(pair.domainB) || 0

    // Skip if either domain has appeared too many times
    if (countA >= maxPerDomain || countB >= maxPerDomain) continue

    selected.push(pair)

    // Update counts
    domainCounts.set(pair.domainA, countA + 1)
    domainCounts.set(pair.domainB, countB + 1)
  }

  // Shuffle selected pairs to add variety to presentation order
  return shuffleArray(selected)
}

/**
 * Top-level convenience function that runs the full pipeline:
 * generate pairs -> sort by novelty -> ensure diversity.
 *
 * @param {Array<{domain: string, keywords: string[], weight?: number}>} interests
 * @param {Array<object>} existingCards - Already generated cards
 * @param {object} [options] - Options forwarded to ensureDiversity
 * @returns {Array<object>} Final list of diverse, novel domain pairs
 */
export function combineDomains(interests, existingCards = [], options = {}) {
  const allPairs = generateDomainPairs(interests)
  const sorted = sortByNovelty(allPairs)
  return ensureDiversity(sorted, existingCards, options)
}
