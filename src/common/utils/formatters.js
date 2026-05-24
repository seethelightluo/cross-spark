export function formatTimestamp(ts) {
  const now = Date.now()
  const diff = now - ts
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (seconds < 60) return '刚刚'
  if (minutes < 60) return `${minutes}分钟前`
  if (hours < 24) return `${hours}小时前`
  if (days < 7) return `${days}天前`

  const date = new Date(ts)
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

export function truncateText(text, maxLen = 100) {
  if (!text || text.length <= maxLen) return text
  return text.slice(0, maxLen) + '...'
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9)
}

export function shuffleArray(arr) {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function getDomainGradient(domainA, domainB, domainColors) {
  const colorA = domainColors[domainA] || { from: '#6366f1', to: '#a855f7' }
  const colorB = domainColors[domainB] || { from: '#3b82f6', to: '#06b6d4' }
  return `linear-gradient(135deg, ${colorA.from}, ${colorB.to})`
}

export function formatRelativeTime(date) {
  return formatTimestamp(typeof date === 'number' ? date : new Date(date).getTime())
}
