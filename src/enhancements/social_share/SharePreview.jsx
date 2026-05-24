import React, { useState, useEffect, useRef } from 'react'

const SHARE_WIDTH = 1080
const SHARE_HEIGHT = 1920

export function ShareCardGenerator() {}

export function generateShareCard(card, canvas) {
  if (!canvas) return Promise.resolve(null)
  const ctx = canvas.getContext('2d')

  return new Promise((resolve) => {
    canvas.width = SHARE_WIDTH
    canvas.height = SHARE_HEIGHT

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, SHARE_WIDTH, SHARE_HEIGHT)
    gradient.addColorStop(0, '#0d0d1a')
    gradient.addColorStop(1, '#1a1a2e')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, SHARE_WIDTH, SHARE_HEIGHT)

    // Decorative gradient circle
    ctx.beginPath()
    ctx.arc(SHARE_WIDTH / 2, 600, 300, 0, Math.PI * 2)
    const circleGrad = ctx.createRadialGradient(SHARE_WIDTH / 2, 600, 0, SHARE_WIDTH / 2, 600, 300)
    circleGrad.addColorStop(0, 'rgba(168, 85, 247, 0.15)')
    circleGrad.addColorStop(1, 'rgba(168, 85, 247, 0)')
    ctx.fillStyle = circleGrad
    ctx.fill()

    // Cross-domain tag
    ctx.font = '600 36px Inter, sans-serif'
    ctx.fillStyle = '#c084fc'
    ctx.textAlign = 'center'
    ctx.fillText(card.subtitle || '', SHARE_WIDTH / 2, 500)

    // Title
    ctx.font = 'bold 64px Inter, Noto Sans SC, sans-serif'
    ctx.fillStyle = '#ffffff'
    wrapText(ctx, card.title, SHARE_WIDTH / 2, 620, SHARE_WIDTH - 200, 80)

    // Insight
    ctx.font = '400 36px Inter, Noto Sans SC, sans-serif'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    wrapText(ctx, `"${card.crossDomainInsight}"`, SHARE_WIDTH / 2, 900, SHARE_WIDTH - 200, 50)

    // Tags
    const tags = card.tags || []
    ctx.font = '400 28px Inter, Noto Sans SC, sans-serif'
    ctx.fillStyle = '#c084fc'
    ctx.fillText(tags.join('  '), SHARE_WIDTH / 2, 1100)

    // Summary
    ctx.font = '300 32px Inter, Noto Sans SC, sans-serif'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
    wrapText(ctx, card.summary, SHARE_WIDTH / 2, 1250, SHARE_WIDTH - 300, 45)

    // Bottom brand
    ctx.font = '500 28px Inter, sans-serif'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.fillText('✨ AI 灵感卡片 — 跨域知识发现', SHARE_WIDTH / 2, 1750)

    // Watermark
    ctx.font = '300 22px Inter, sans-serif'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
    ctx.fillText('探索兴趣的无限可能', SHARE_WIDTH / 2, 1800)

    canvas.toBlob(blob => resolve(blob), 'image/png')
  })
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  if (!text) return
  const chars = text.split('')
  let line = ''
  let lineY = y

  for (const char of chars) {
    const testLine = line + char
    if (ctx.measureText(testLine).width > maxWidth) {
      ctx.fillText(line, x, lineY)
      line = char
      lineY += lineHeight
    } else {
      line = testLine
    }
  }
  ctx.fillText(line, x, lineY)
}

export function SharePreview({ card, onClose }) {
  const canvasRef = useRef(null)
  const [blob, setBlob] = useState(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    generateShareCard(card, canvasRef.current).then(setBlob)
  }, [card])

  const handleSave = () => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `insight-${card.id}.png`
    a.click()
    URL.revokeObjectURL(url)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 'var(--z-modal)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.8)',
        animation: 'fadeIn 0.3s ease-out',
      }}
      onClick={onClose}
    >
      <div
        style={{
          maxWidth: 360, maxHeight: '85vh', borderRadius: 'var(--radius-lg)',
          overflow: 'hidden', background: 'var(--color-surface)',
          animation: 'scaleIn 0.3s var(--ease-spring)',
        }}
        onClick={e => e.stopPropagation()}
      >
        <canvas
          ref={canvasRef}
          style={{ width: '100%', height: 'auto', display: 'block' }}
        />
        <div style={{ padding: 'var(--spacing-md)', display: 'flex', gap: 12 }}>
          <button
            onClick={handleSave}
            style={{
              flex: 1, padding: '10px', borderRadius: 'var(--radius-md)',
              background: 'var(--gradient-primary)', color: '#fff',
              fontWeight: 500, fontSize: '0.9rem',
            }}
          >
            {saved ? '✓ 已保存' : '保存图片'}
          </button>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: '10px', borderRadius: 'var(--radius-md)',
              background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
              color: 'var(--color-text)', fontWeight: 500, fontSize: '0.9rem',
            }}
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
