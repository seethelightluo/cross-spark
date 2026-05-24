import React from 'react'
import { getMemory } from './AgentMemory.js'

function formatTimestamp(ts) {
  if (!ts) return ''
  const date = new Date(ts)
  const pad = (n) => String(n).padStart(2, '0')
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function ExplorationMap() {
  const memory = getMemory()
  const path = memory.explorationPath

  if (path.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--spacing-xl)', color: 'var(--color-text-secondary)' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🗺️</div>
        <div>还没有探索记录</div>
        <div style={{ fontSize: '0.85rem', marginTop: 4 }}>开始浏览卡片来建立你的知识探索地图</div>
      </div>
    )
  }

  const uniqueDomains = [...new Set(path.flatMap(e => e.domains))]
  const discoveries = memory.crossDomainDiscoveries.length

  const actionIcons = {
    viewed: '👁️',
    liked: '❤️',
    commented: '💬',
    deep_dived: '🔍',
    see_you_later: '⏰',
  }

  return (
    <div style={{ padding: 'var(--spacing-md)' }}>
      <div style={{
        display: 'flex', justifyContent: 'space-around', marginBottom: 'var(--spacing-lg)',
        padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)',
        background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>{path.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>已探索</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-secondary)' }}>{uniqueDomains.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>领域</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-accent)' }}>{discoveries}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>跨域联系</div>
        </div>
      </div>

      <div style={{ position: 'relative', paddingLeft: 24 }}>
        <div style={{
          position: 'absolute', left: 11, top: 0, bottom: 0,
          width: 2, background: 'var(--color-border)',
        }} />

        {path.slice(-20).reverse().map((entry, i) => (
          <div
            key={i}
            style={{
              position: 'relative', marginBottom: 'var(--spacing-md)',
              paddingLeft: 20,
              animation: `slideInRight 0.3s var(--ease-out) ${i * 50}ms both`,
            }}
          >
            <div style={{
              position: 'absolute', left: -17, top: 4,
              width: 10, height: 10, borderRadius: '50%',
              background: entry.action === 'deep_dived' ? 'var(--color-accent)' : 'var(--color-primary)',
              border: '2px solid var(--color-bg)',
            }} />

            <div style={{
              borderRadius: 'var(--radius-sm)', padding: '8px 12px',
              background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <span>{actionIcons[entry.action] || '📌'}</span>
                <span style={{ fontWeight: 500, fontSize: '0.85rem' }}>{entry.title}</span>
              </div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {entry.domains.map(d => (
                  <span key={d} style={{
                    padding: '1px 8px', borderRadius: 'var(--radius-full)',
                    background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.2)',
                    color: '#c084fc', fontSize: '0.7rem',
                  }}>{d}</span>
                ))}
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.7rem', marginLeft: 'auto' }}>
                  {formatTimestamp(entry.timestamp)}
                </span>
              </div>
              {entry.comment && (
                <div style={{ marginTop: 4, color: 'var(--color-text-secondary)', fontSize: '0.75rem', fontStyle: 'italic' }}>
                  "{entry.comment}"
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
