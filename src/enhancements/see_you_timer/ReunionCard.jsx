import React from 'react'
import { TIMER_OPTIONS, markRecordViewed } from './TimerScheduler.js'
import { formatTimestamp } from '../../common/utils/formatters.js'

export function ReunionCard({ record, onView, onDismiss }) {
  const opt = TIMER_OPTIONS[record.timerType]

  const getTimeText = () => {
    const elapsed = Date.now() - record.createdAt
    const mins = Math.floor(elapsed / 60000)
    if (mins < 60) return `${mins}分钟前`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}小时前`
    return `${Math.floor(hrs / 24)}天前`
  }

  const getLabel = () => {
    switch (record.timerType) {
      case '5min': return '想换个角度看看的'
      case '30min': return '想深入了解的'
      case '3days': return '想追踪最新进展的'
      default: return '之前想回来看看的'
    }
  }

  const handleView = () => {
    markRecordViewed(record.id)
    onView?.(record)
  }

  return (
    <div
      className="reunion-card"
      style={{
        borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)',
        background: 'rgba(168, 85, 247, 0.1)',
        border: '1px solid rgba(168, 85, 247, 0.3)',
        animation: 'glowPulse 3s ease-in-out infinite, slideUp 0.5s var(--ease-out)',
        position: 'relative', overflow: 'hidden',
      }}
    >
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: 'var(--gradient-primary)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0',
      }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <span style={{
          padding: '2px 10px', borderRadius: 'var(--radius-full)',
          background: 'rgba(168, 85, 247, 0.2)', border: '1px solid rgba(168, 85, 247, 0.3)',
          color: '#c084fc', fontSize: '0.7rem', fontWeight: 600,
        }}>
          ⏰ 再见约定
        </span>
        <span style={{ color: 'var(--color-text-muted)', fontSize: '0.7rem' }}>
          {getTimeText()}
        </span>
      </div>

      <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>
        你{getTimeText()}{getLabel()}
      </div>

      <div style={{ color: 'var(--color-text)', fontWeight: 600, marginBottom: 12, lineHeight: 1.4 }}>
        {record.cardTitle}
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={handleView}
          style={{
            flex: 1, padding: '8px 16px', borderRadius: 'var(--radius-md)',
            background: 'var(--gradient-primary)', color: '#fff',
            fontWeight: 500, fontSize: '0.85rem',
            transition: 'all var(--duration-fast) var(--ease-out)',
          }}
        >
          {opt?.icon} 看看新内容
        </button>
        <button
          onClick={() => onDismiss?.(record.id)}
          style={{
            padding: '8px 16px', borderRadius: 'var(--radius-md)',
            background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
            color: 'var(--color-text-secondary)', fontSize: '0.85rem',
          }}
        >
          稍后
        </button>
      </div>
    </div>
  )
}
