import React, { useState, useRef } from 'react'

export function SwipeAction({ children, onSwipeLeft, onSwipeRight, threshold = 100 }) {
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startX = useRef(0)
  const startY = useRef(0)
  const isHorizontal = useRef(null)

  const handleStart = (x, y) => {
    startX.current = x
    startY.current = y
    setDragging(true)
    isHorizontal.current = null
  }

  const handleMove = (x, y) => {
    if (!dragging) return
    const dx = x - startX.current
    const dy = y - startY.current

    if (isHorizontal.current === null) {
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        isHorizontal.current = Math.abs(dx) > Math.abs(dy)
      }
      return
    }

    if (!isHorizontal.current) return
    setOffset(dx * 0.5)
  }

  const handleEnd = () => {
    if (!dragging) return
    setDragging(false)

    if (offset > threshold) onSwipeRight?.()
    else if (offset < -threshold) onSwipeLeft?.()

    setOffset(0)
  }

  const direction = offset > 0 ? 'right' : offset < 0 ? 'left' : null
  const bgColor = direction === 'right' ? 'rgba(34, 197, 94, 0.1)' : direction === 'left' ? 'rgba(239, 68, 68, 0.1)' : 'transparent'
  const borderColor = direction === 'right' ? 'rgba(34, 197, 94, 0.3)' : direction === 'left' ? 'rgba(239, 68, 68, 0.3)' : 'transparent'

  return (
    <div
      style={{
        position: 'relative',
        transform: `translateX(${offset}px)`,
        transition: dragging ? 'none' : 'transform 0.3s var(--ease-out)',
      }}
      onTouchStart={(e) => handleStart(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchMove={(e) => handleMove(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchEnd={handleEnd}
      onMouseDown={(e) => handleStart(e.clientX, e.clientY)}
      onMouseMove={(e) => { if (dragging) handleMove(e.clientX, e.clientY) }}
      onMouseUp={handleEnd}
      onMouseLeave={() => dragging && handleEnd()}
    >
      <div style={{
        position: 'absolute', inset: -2,
        borderRadius: 'var(--radius-lg)',
        background: bgColor,
        border: `2px solid ${borderColor}`,
        transition: dragging ? 'none' : 'all 0.3s',
        pointerEvents: 'none',
      }} />
      {direction && Math.abs(offset) > 30 && (
        <div style={{
          position: 'absolute', top: '50%', transform: 'translateY(-50%)',
          [direction === 'right' ? 'right' : 'left']: -30,
          color: direction === 'right' ? '#22c55e' : '#ef4444',
          fontSize: '1.2rem', fontWeight: 600, opacity: Math.min(1, Math.abs(offset) / threshold),
        }}>
          {direction === 'right' ? '⭐' : '✕'}
        </div>
      )}
      {children}
    </div>
  )
}
