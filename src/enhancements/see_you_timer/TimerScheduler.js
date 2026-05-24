import { generateId } from '../../common/utils/formatters.js'

const getActiveProfileId = () => {
  if (typeof window === 'undefined' || !window.localStorage) return null
  return localStorage.getItem('active_profile_id')
}

const getStorageKey = () => {
  const profileId = getActiveProfileId()
  return profileId ? `see_you_records_${profileId}` : 'see_you_records_default'
}

const MAX_RECORDS = 10

export const TIMER_OPTIONS = {
  '5min': { label: '5分钟后', duration: 5 * 60 * 1000, icon: '⏱️' },
  '30min': { label: '30分钟后', duration: 30 * 60 * 1000, icon: '⏰' },
  '3days': { label: '3天后', duration: 3 * 24 * 60 * 60 * 1000, icon: '📅' },
}

export function getAllRecords() {
  try {
    return JSON.parse(localStorage.getItem(getStorageKey()) || '[]')
  } catch {
    return []
  }
}

export function saveRecords(records) {
  localStorage.setItem(getStorageKey(), JSON.stringify(records))
}

export function createSeeYouRecord(card, timerType) {
  const records = getAllRecords()
  if (records.length >= MAX_RECORDS) {
    records.sort((a, b) => a.scheduledAt - b.scheduledAt)
    records.shift()
  }

  const option = TIMER_OPTIONS[timerType]
  const record = {
    id: generateId(),
    cardId: card.id,
    cardTitle: card.title,
    sourceDomains: card.sourceDomains || [],
    summary: card.summary || '',
    fullContent: card.fullContent || '',
    timerType,
    scheduledAt: Date.now() + option.duration,
    createdAt: Date.now(),
    status: 'pending',
  }

  records.push(record)
  saveRecords(records)
  return record
}

export function getReadyRecords() {
  const now = Date.now()
  return getAllRecords().filter(r => r.status === 'pending' && r.scheduledAt <= now)
}

export function getPendingRecords() {
  return getAllRecords().filter(r => r.status === 'pending' && r.scheduledAt > Date.now())
}

export function markRecordViewed(recordId) {
  const records = getAllRecords()
  const record = records.find(r => r.id === recordId)
  if (record) {
    record.status = 'viewed'
    saveRecords(records)
  }
}

export function deleteRecord(recordId) {
  saveRecords(getAllRecords().filter(r => r.id !== recordId))
}
