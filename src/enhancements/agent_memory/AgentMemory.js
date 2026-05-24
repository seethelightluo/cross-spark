const ACTIVE_PROFILE_ID_KEY = 'active_profile_id'

function getProfileMemoryKey() {
  if (typeof window === 'undefined' || !window.localStorage) return 'agent_memory_default'
  const activeId = localStorage.getItem(ACTIVE_PROFILE_ID_KEY)
  return activeId ? `agent_memory_${activeId}` : 'agent_memory_default'
}

const DEFAULT_MEMORY = {
  userId: 'default_user',
  explorationPath: [],
  interestEvolution: [],
  crossDomainDiscoveries: [],
  sessions: [],
}

function loadMemory() {
  const key = getProfileMemoryKey()
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : { ...DEFAULT_MEMORY }
  } catch {
    return { ...DEFAULT_MEMORY }
  }
}

function saveMemory(memory) {
  const key = getProfileMemoryKey()
  localStorage.setItem(key, JSON.stringify(memory))
}

export function getMemory() {
  return loadMemory()
}

export function recordExploration(card, action, extra = {}) {
  const memory = loadMemory()
  const entry = {
    cardId: card.id,
    title: card.title,
    domains: card.sourceDomains || [],
    action,
    duration: extra.duration || 0,
    comment: extra.comment || '',
    timestamp: Date.now(),
    triggeredCards: extra.triggeredCards || [],
  }
  memory.explorationPath.push(entry)

  if (action === 'commented' && extra.comment) {
    for (const domain of card.sourceDomains || []) {
      updateInterestWeight(memory, domain, 0.2)
    }
  } else if (action === 'deep_dived') {
    for (const domain of card.sourceDomains || []) {
      updateInterestWeight(memory, domain, 0.3)
    }
  } else if (action === 'see_you_later') {
    for (const domain of card.sourceDomains || []) {
      updateInterestWeight(memory, domain, 0.25)
    }
  } else if (action === 'viewed') {
    for (const domain of card.sourceDomains || []) {
      updateInterestWeight(memory, domain, 0.1)
    }
  }

  saveMemory(memory)
  return entry
}

function updateInterestWeight(memory, domain, delta) {
  let entry = memory.interestEvolution.find(e => e.domain === domain)
  if (!entry) {
    entry = {
      domain,
      initialWeight: 0.5,
      currentWeight: 0.5,
      peakWeight: 0.5,
      trend: 'stable',
      history: [],
    }
    memory.interestEvolution.push(entry)
  }

  const prevWeight = entry.currentWeight
  entry.currentWeight = Math.max(0.1, Math.min(1.0, entry.currentWeight + delta))
  entry.peakWeight = Math.max(entry.peakWeight, entry.currentWeight)
  entry.trend = entry.currentWeight > prevWeight ? 'rising' : entry.currentWeight < prevWeight ? 'declining' : 'stable'
  entry.history.push({ weight: entry.currentWeight, timestamp: Date.now() })

  if (entry.history.length > 100) entry.history = entry.history.slice(-100)
}

export function recordCrossDomainDiscovery(domainA, domainB, cardId) {
  const memory = loadMemory()
  memory.crossDomainDiscoveries.push({
    domainA, domainB, cardId, timestamp: Date.now(),
  })
  saveMemory(memory)
}

export function startSession() {
  const memory = loadMemory()
  const session = {
    startTime: Date.now(),
    endTime: null,
    cardsViewed: 0,
    commentsCount: 0,
  }
  memory.sessions.push(session)
  saveMemory(memory)
  return memory.sessions.length - 1
}

export function endSession(sessionIndex) {
  const memory = loadMemory()
  if (memory.sessions[sessionIndex]) {
    memory.sessions[sessionIndex].endTime = Date.now()
    saveMemory(memory)
  }
}

export function incrementSessionCounter(sessionIndex, field) {
  const memory = loadMemory()
  if (memory.sessions[sessionIndex] && field in memory.sessions[sessionIndex]) {
    memory.sessions[sessionIndex][field]++
    saveMemory(memory)
  }
}

export function getInterestSummary() {
  const memory = loadMemory()
  const evolution = memory.interestEvolution
  if (evolution.length === 0) return '暂无探索记录'

  const sorted = [...evolution].sort((a, b) => b.currentWeight - a.currentWeight)
  const top = sorted.slice(0, 5)
  const total = memory.explorationPath.length
  const discoveries = memory.crossDomainDiscoveries.length

  return `已浏览${total}张卡片，最感兴趣的领域是${top.map(t => t.domain).join('、')}，发现${discoveries}个跨域联系`
}

export function getMemoryForPrompt() {
  const memory = loadMemory()
  if (memory.explorationPath.length === 0) return ''

  const recent = memory.explorationPath.slice(-5)
  const topInterests = memory.interestEvolution
    .sort((a, b) => b.currentWeight - a.currentWeight)
    .slice(0, 5)
    .map(e => `${e.domain}(权重${e.currentWeight.toFixed(1)})`)
    .join('、')

  const recentComments = recent
    .filter(e => e.comment)
    .map(e => `"${e.comment}"`)
    .join('、')

  return `用户探索历史：已浏览${memory.explorationPath.length}张卡片，最感兴趣的领域是${topInterests}。` +
    (recentComments ? `最近评论提到了${recentComments}。` : '')
}
