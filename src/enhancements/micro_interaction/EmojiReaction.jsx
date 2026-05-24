import React, { useState } from 'react'

const EMOJIS = [
  { emoji: '🤯', label: '震惊' },
  { emoji: '💡', label: '灵感' },
  { emoji: '🔥', label: '有价值' },
  { emoji: '🤔', label: '想深入' },
  { emoji: '😐', label: '一般' },
]

export function EmojiReaction({ onReact, cardId }) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [particles, setParticles] = useState([])

  const handleReact = (emoji) => {
    setSelected(emoji)
    setIsOpen(false)

    const newParticles = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      emoji: emoji.emoji,
      x: (Math.random() - 0.5) * 40,
      delay: i * 50,
    }))
    setParticles(newParticles)
    setTimeout(() => setParticles([]), 1500)

    onReact?.(emoji, cardId)
  }

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        onContextMenu={(e) => { e.preventDefault(); setIsOpen(true) }}
        style={{
          width: 40, height: 40, borderRadius: '50%',
          background: selected ? 'rgba(168, 85, 247, 0.2)' : 'var(--glass-bg)',
          border: `1px solid ${selected ? 'rgba(168, 85, 247, 0.3)' : 'var(--glass-border)'}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: selected ? '1.2rem' : '1.1rem',
          transition: 'all var(--duration-fast) var(--ease-out)',
        }}
      >
        {selected ? selected.emoji : '😊'}
      </button>

      {particles.map(p => (
        <span
          key={p.id}
          style={{
            position: 'absolute', bottom: '100%', left: '50%',
            transform: `translateX(${p.x}px)`,
            fontSize: '1.2rem', pointerEvents: 'none',
            animation: `floatUp 1s ease-out ${p.delay}ms forwards`,
            opacity: 0,
          }}
        >
          {p.emoji}
        </span>
      ))}

      {isOpen && (
        <div
          style={{
            position: 'absolute', bottom: '100%', left: '50%',
            transform: 'translateX(-50%)', marginBottom: 8,
            display: 'flex', gap: 4, padding: 8,
            borderRadius: 'var(--radius-xl)',
            background: 'rgba(20, 20, 40, 0.95)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--glass-border)',
            boxShadow: 'var(--shadow-lg)',
            animation: 'scaleIn 0.2s var(--ease-spring)',
            zIndex: 100,
          }}
        >
          {EMOJIS.map(e => (
            <button
              key={e.emoji}
              onClick={() => handleReact(e)}
              title={e.label}
              style={{
                width: 36, height: 36, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.2rem',
                transition: 'transform var(--duration-fast) var(--ease-spring)',
                background: 'transparent',
              }}
              onMouseEnter={ev => ev.target.style.transform = 'scale(1.3)'}
              onMouseLeave={ev => ev.target.style.transform = 'scale(1)'}
            >
              {e.emoji}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @keyframes floatUp {
          0% { opacity: 1; transform: translateX(var(--x, 0px)) translateY(0); }
          100% { opacity: 0; transform: translateX(var(--x, 0px)) translateY(-60px); }
        }
      `}</style>
    </div>
  )
}
