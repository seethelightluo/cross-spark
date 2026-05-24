import React from 'react'

const sizeMap = { sm: 40, md: 64, lg: 96 }

export function Loading({ type = 'spinner', size = 'md', text }) {
  const s = sizeMap[size] || sizeMap.md

  if (type === 'skeleton') {
    return (
      <div className="skeleton-loader" style={{ width: '100%', height: s * 3 }}>
        <div className="skeleton-line" style={{ width: '60%', height: 20, marginBottom: 12 }} />
        <div className="skeleton-line" style={{ width: '90%', height: 16, marginBottom: 8 }} />
        <div className="skeleton-line" style={{ width: '75%', height: 16, marginBottom: 8 }} />
        <div className="skeleton-line" style={{ width: '40%', height: 16 }} />
        <style>{`
          .skeleton-line {
            background: linear-gradient(90deg, var(--color-surface) 25%, var(--color-surface-hover) 50%, var(--color-surface) 75%);
            background-size: 200% 100%;
            animation: shimmer 1.5s infinite;
            border-radius: var(--radius-sm);
          }
        `}</style>
      </div>
    )
  }

  if (type === 'streaming') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>{text || '思考中'}</span>
        <span className="streaming-dots">
          <span>.</span><span>.</span><span>.</span>
        </span>
        <style>{`
          .streaming-dots span {
            animation: pulse 1.4s infinite;
          }
          .streaming-dots span:nth-child(2) { animation-delay: 0.2s; }
          .streaming-dots span:nth-child(3) { animation-delay: 0.4s; }
        `}</style>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: s, height: s,
        border: `3px solid var(--color-border)`,
        borderTopColor: 'var(--color-primary)',
        borderRadius: '50%',
        animation: 'spin 1s linear infinite',
      }} />
      {text && <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem' }}>{text}</span>}
    </div>
  )
}
