import React, { useState, useRef } from 'react'
import { createSeeYouRecord, TIMER_OPTIONS } from './TimerScheduler.js'

export function SeeYouTimer({ card, onComplete }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const ref = useRef(null)

  const handleSelect = (timerType) => {
    const record = createSeeYouRecord(card, timerType)
    setSelected(timerType)
    setIsOpen(false)
    setTimeout(() => onComplete?.(record), 300)
  }

  if (selected) {
    const opt = TIMER_OPTIONS[selected]
    return (
      <button
        className="see-you-timer see-you-timer--active"
        onClick={() => { setSelected(null) }}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 14px', borderRadius: 'var(--radius-full)',
          background: 'rgba(233, 105, 80, 0.08)', border: '1px solid rgba(233, 105, 80, 0.2)',
          color: 'var(--color-primary)', fontSize: '0.8rem', fontWeight: 500,
          animation: 'fadeIn 0.3s ease-out',
        }}
      >
        {opt.icon} {opt.label}再见
      </button>
    )
  }

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 14px', borderRadius: 'var(--radius-full)',
          background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
          color: 'var(--color-text-secondary)', fontSize: '0.8rem', fontWeight: 500,
          transition: 'all var(--duration-fast) var(--ease-out)',
        }}
      >
        🔔 再见
      </button>

      {isOpen && (
        <div
          className="see-you-timer__options"
          style={{
            position: 'absolute', bottom: '100%', left: '50%',
            transform: 'translateX(-50%)', marginBottom: 8,
            display: 'flex', flexDirection: 'column', gap: 4,
            padding: 8, borderRadius: 'var(--radius-md)',
            background: 'rgba(255, 255, 255, 0.96)',
            backdropFilter: 'blur(12px)', border: '1px solid var(--glass-border)',
            boxShadow: 'var(--shadow-lg)', minWidth: 160,
            animation: 'scaleIn 0.2s var(--ease-spring)', zIndex: 100,
          }}
        >
          {Object.entries(TIMER_OPTIONS).map(([key, opt]) => (
            <button
              key={key}
              onClick={() => handleSelect(key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                padding: '8px 12px', borderRadius: 'var(--radius-sm)',
                color: 'var(--color-text)', fontSize: '0.85rem',
                transition: 'all var(--duration-fast) var(--ease-out)',
                textAlign: 'left', width: '100%',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(233, 105, 80, 0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <span>{opt.icon}</span>
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
