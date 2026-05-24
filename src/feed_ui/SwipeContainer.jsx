import React, { useRef, useState, useEffect, useCallback } from 'react'

const AUTOPLAY_INTERVAL = 5000
const SWIPE_THRESHOLD = 50

export function SwipeContainer({ children, autoPlay = true, className = '' }) {
  const containerRef = useRef(null)
  const trackRef = useRef(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState(0)
  const dragStartRef = useRef({ x: 0, time: 0 })
  const prevOffsetRef = useRef(0)
  const autoPlayRef = useRef(null)
  const isInteractingRef = useRef(false)
  const rafRef = useRef(null)

  const count = React.Children.count(children)
  const childArray = React.Children.toArray(children)

  // --- Measure card width from container ---
  const getCardWidth = useCallback(() => {
    if (!containerRef.current) return 300
    return containerRef.current.offsetWidth
  }, [])

  // --- Compute track offset for a given index ---
  const getOffsetForIndex = useCallback(
    (index) => {
      const w = getCardWidth()
      return -index * w
    },
    [getCardWidth]
  )

  // --- Apply transform via rAF ---
  const applyTransform = useCallback((offset, animate = true) => {
    if (!trackRef.current) return
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = requestAnimationFrame(() => {
      const track = trackRef.current
      if (!track) return
      track.style.transition = animate ? 'transform 0.4s cubic-bezier(0.25, 1, 0.5, 1)' : 'none'
      track.style.transform = `translateX(${offset}px)`
    })
  }, [])

  // --- Snap to nearest card ---
  const snapToNearest = useCallback(
    (velocity) => {
      const w = getCardWidth()
      const currentOffset = prevOffsetRef.current + dragOffset
      let targetIndex = Math.round(-currentOffset / w)

      // Velocity-based swipe
      if (Math.abs(velocity) > 0.4) {
        if (velocity > 0 && targetIndex > 0) targetIndex -= 1
        else if (velocity < 0 && targetIndex < count - 1) targetIndex += 1
      }

      targetIndex = Math.max(0, Math.min(count - 1, targetIndex))
      setActiveIndex(targetIndex)
      const targetOffset = getOffsetForIndex(targetIndex)
      prevOffsetRef.current = targetOffset
      setDragOffset(0)
      applyTransform(targetOffset, true)
    },
    [count, dragOffset, getCardWidth, getOffsetForIndex, applyTransform]
  )

  // --- Pointer handlers ---
  const handlePointerDown = useCallback(
    (e) => {
      setIsDragging(true)
      isInteractingRef.current = true
      clearAutoPlay()
      const clientX = e.touches ? e.touches[0].clientX : e.clientX
      dragStartRef.current = { x: clientX, time: Date.now() }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const handlePointerMove = useCallback(
    (e) => {
      if (!isDragging) return
      const clientX = e.touches ? e.touches[0].clientX : e.clientX
      const diff = clientX - dragStartRef.current.x
      setDragOffset(diff)
      applyTransform(prevOffsetRef.current + diff, false)
    },
    [isDragging, applyTransform]
  )

  const handlePointerUp = useCallback(() => {
    if (!isDragging) return
    setIsDragging(false)
    const elapsed = Date.now() - dragStartRef.current.time
    const velocity = dragOffset / Math.max(elapsed, 1)
    snapToNearest(velocity)
    // Resume autoplay after a delay
    setTimeout(() => {
      isInteractingRef.current = false
    }, 3000)
  }, [isDragging, dragOffset, snapToNearest])

  const handlePointerCancel = useCallback(() => {
    if (!isDragging) return
    setIsDragging(false)
    setDragOffset(0)
    applyTransform(prevOffsetRef.current, true)
  }, [isDragging, applyTransform])

  // --- Auto-play ---
  const clearAutoPlay = useCallback(() => {
    if (autoPlayRef.current) {
      clearInterval(autoPlayRef.current)
      autoPlayRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!autoPlay || count <= 1) {
      clearAutoPlay()
      return
    }
    autoPlayRef.current = setInterval(() => {
      if (isInteractingRef.current) return
      setActiveIndex((prev) => {
        const next = (prev + 1) % count
        const offset = getOffsetForIndex(next)
        prevOffsetRef.current = offset
        applyTransform(offset, true)
        return next
      })
    }, AUTOPLAY_INTERVAL)
    return clearAutoPlay
  }, [autoPlay, count, clearAutoPlay, getOffsetForIndex, applyTransform])

  // --- Keyboard nav ---
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) => {
          const next = Math.max(0, prev - 1)
          const offset = getOffsetForIndex(next)
          prevOffsetRef.current = offset
          applyTransform(offset, true)
          return next
        })
      } else if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => {
          const next = Math.min(count - 1, prev + 1)
          const offset = getOffsetForIndex(next)
          prevOffsetRef.current = offset
          applyTransform(offset, true)
          return next
        })
      }
    }
    container.addEventListener('keydown', handleKeyDown)
    return () => container.removeEventListener('keydown', handleKeyDown)
  }, [count, getOffsetForIndex, applyTransform])

  // --- Resize: re-snap ---
  useEffect(() => {
    const handleResize = () => {
      const offset = getOffsetForIndex(activeIndex)
      prevOffsetRef.current = offset
      applyTransform(offset, false)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [activeIndex, getOffsetForIndex, applyTransform])

  // --- Dot click ---
  const goToIndex = useCallback(
    (index) => {
      isInteractingRef.current = true
      clearAutoPlay()
      setActiveIndex(index)
      const offset = getOffsetForIndex(index)
      prevOffsetRef.current = offset
      applyTransform(offset, true)
      setTimeout(() => {
        isInteractingRef.current = false
      }, 3000)
    },
    [getOffsetForIndex, applyTransform, clearAutoPlay]
  )

  return (
    <div
      ref={containerRef}
      className={`swipe-container ${className}`}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="推荐卡片轮播"
    >
      <div
        className="swipe-container__viewport"
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        onTouchCancel={handlePointerCancel}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerCancel}
      >
        <div ref={trackRef} className="swipe-container__track">
          {childArray.map((child, i) => {
            const distance = Math.abs(i - activeIndex)
            const isAdjacent = distance === 1
            return (
              <div
                key={i}
                className={`swipe-container__slide ${i === activeIndex ? 'swipe-container__slide--active' : ''}`}
                style={{
                  transform: isAdjacent ? 'scale(0.88)' : distance > 1 ? 'scale(0.8)' : 'scale(1)',
                  filter: distance > 0 ? `blur(${distance * 1.5}px)` : 'none',
                  opacity: distance > 1 ? 0.5 : 1 - distance * 0.2,
                }}
                aria-hidden={i !== activeIndex}
              >
                {child}
              </div>
            )
          })}
        </div>
      </div>

      {/* Dot indicators */}
      {count > 1 && (
        <div className="swipe-container__dots" role="tablist" aria-label="卡片指示器">
          {childArray.map((_, i) => (
            <button
              key={i}
              className={`swipe-container__dot ${i === activeIndex ? 'swipe-container__dot--active' : ''}`}
              role="tab"
              aria-selected={i === activeIndex}
              aria-label={`第 ${i + 1} 张卡片`}
              onClick={() => goToIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
