const DECAY_RATE = 0.05
const MIN_WEIGHT = 0.1
const MAX_WEIGHT = 1.0

export function evolveInterests(interestEvolution) {
  const now = Date.now()
  const oneDay = 24 * 60 * 60 * 1000

  return interestEvolution.map(entry => {
    const daysSinceUpdate = entry.history.length > 0
      ? (now - entry.history[entry.history.length - 1].timestamp) / oneDay
      : 30

    if (daysSinceUpdate < 1) return entry

    const decay = Math.pow(1 - DECAY_RATE, daysSinceUpdate)
    const newWeight = Math.max(MIN_WEIGHT, entry.currentWeight * decay)

    return {
      ...entry,
      currentWeight: newWeight,
      trend: newWeight < entry.currentWeight ? 'declining' : 'stable',
    }
  })
}

export function applyInteraction(interestEvolution, domains, action) {
  const deltaMap = {
    click: 0.1,
    comment: 0.2,
    deep_dive: 0.3,
    see_you_later: 0.25,
    like: 0.15,
    dismiss: -0.1,
  }
  const delta = deltaMap[action] || 0.1

  return interestEvolution.map(entry => {
    if (!domains.includes(entry.domain)) return entry

    const newWeight = Math.max(MIN_WEIGHT, Math.min(MAX_WEIGHT, entry.currentWeight + delta))
    return {
      ...entry,
      currentWeight: newWeight,
      peakWeight: Math.max(entry.peakWeight, newWeight),
      trend: newWeight > entry.currentWeight ? 'rising' : newWeight < entry.currentWeight ? 'declining' : 'stable',
      history: [...entry.history, { weight: newWeight, timestamp: Date.now() }],
    }
  })
}
