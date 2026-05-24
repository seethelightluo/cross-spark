import React, { useEffect, useState } from 'react'
import { getMemory, startSession, endSession } from './AgentMemory.js'
import { getReadyRecords } from '../see_you_timer/TimerScheduler.js'
import { ReunionCard } from '../see_you_timer/ReunionCard.jsx'
import { formatTimestamp } from '../../common/utils/formatters.js'

export function WelcomeBack({ onNavigate, children }) {
  const [memory, setMemory] = useState(null)
  const [readyRecords, setReadyRecords] = useState([])
  const [showWelcome, setShowWelcome] = useState(false)
  const [sessionIdx, setSessionIdx] = useState(null)

  useEffect(() => {
    const m = getMemory()
    setMemory(m)
    setReadyRecords(getReadyRecords())
    const idx = startSession()
    setSessionIdx(idx)

    const hasExplored = m.explorationPath.length > 0
    const hasReadyRecords = getReadyRecords().length > 0
    if (hasExplored || hasReadyRecords) {
      setShowWelcome(true)
    }

    return () => endSession(idx)
  }, [])

  const getWelcomeMessage = () => {
    if (!memory || memory.explorationPath.length === 0) return null

    const path = memory.explorationPath
    const totalCards = path.length
    const lastDomains = [...new Set(path.slice(-3).flatMap(e => e.domains))]

    return {
      title: '欢迎回来',
      subtitle: `上次你探索了${lastDomains.join('和')}的跨域联系，`,
      detail: `已经发现了${memory.crossDomainDiscoveries.length}个跨域联系，今天我为你准备了更多新发现。`,
    }
  }

  const handleDismiss = (recordId) => {
    setReadyRecords(prev => prev.filter(r => r.id !== recordId))
  }

  if (!showWelcome || (!readyRecords.length && !getWelcomeMessage())) {
    return <>{children}</>
  }

  const msg = getWelcomeMessage()

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 'var(--spacing-md)' }}>
      {readyRecords.length > 0 && (
        <div style={{ marginBottom: 'var(--spacing-lg)' }}>
          <div style={{
            fontSize: '0.85rem', color: 'var(--color-text-secondary)', marginBottom: 'var(--spacing-sm)',
            fontWeight: 500,
          }}>
            ⏰ 你有到期的"再见约定"
          </div>
          {readyRecords.map(record => (
            <ReunionCard
              key={record.id}
              record={record}
              onDismiss={handleDismiss}
            />
          ))}
        </div>
      )}

      {msg && readyRecords.length === 0 && (
        <div
          style={{
            borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)',
            background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)',
            marginBottom: 'var(--spacing-lg)',
            animation: 'slideUp 0.5s var(--ease-out)',
          }}
        >
          <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: 8 }}>
            ✨ {msg.title}
          </div>
          <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', lineHeight: 1.6 }}>
            {msg.subtitle}
            <br />
            {msg.detail}
          </div>
          <button
            onClick={() => setShowWelcome(false)}
            style={{
              marginTop: 16, padding: '8px 24px', borderRadius: 'var(--radius-full)',
              background: 'var(--gradient-primary)', color: '#fff',
              fontWeight: 500, fontSize: '0.85rem',
            }}
          >
            开始探索
          </button>
        </div>
      )}

      {!showWelcome && children}
    </div>
  )
}
