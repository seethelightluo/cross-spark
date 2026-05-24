import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSparkStore } from './SparkStore.js'
import { useProfileStore } from '../user_profile/ProfileStore.js'
import './sparking.css'

/**
 * Icon map for each spark type. The icon is rendered as an SVG inline
 * to avoid external font dependencies and keep the bundle light.
 */
const TYPE_ICONS = {
  quote: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 3h4v4H4v2c0 1.1.9 2 2 2v2c-2.2 0-4-1.8-4-4V3zm8 0h4v4h-2v2c0 1.1.9 2 2 2v2c-2.2 0-4-1.8-4-4V3z" fill="currentColor" opacity="0.8"/>
    </svg>
  ),
  company: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 14V3h4v2h6v9H3zm1.5-1.5h2v-1h-2v1zm0-2h2v-1h-2v1zm0-2h2V7.5h-2V8.5zm4 4h2v-1h-2v1zm0-2h2v-1h-2v1zm0-2h2V7.5h-2V8.5z" fill="currentColor" opacity="0.8"/>
    </svg>
  ),
  landmark: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1L2 5v1h12V5L8 1zM4 7v5H2v1h12v-1h-2V7H9v5H7V7H4z" fill="currentColor" opacity="0.8"/>
    </svg>
  ),
  object: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1L3 8l5 7 5-7L8 1zm0 2.4L10.8 7H5.2L8 3.4z" fill="currentColor" opacity="0.8"/>
    </svg>
  ),
  history: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 2a6 6 0 106 6h-1.5a4.5 4.5 0 11-1.3-3.2L9 7h5V2l-1.7 1.7A6 6 0 008 2z" fill="currentColor" opacity="0.8"/>
    </svg>
  ),
  science: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 2v4.5l-3 5V14h10v-2.5l-3-5V2H6zm-1 0h6M5 11h6" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.8"/>
    </svg>
  ),
  art: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 1.5c-.6 0-1.2.2-1.7.5L3 9.3V13h3.7l7.3-7.3c.8-1 .6-2.5-.4-3.3-.4-.3-1-.5-1.6-.5zM6 11.5H5v-1l5.5-5.5 1 1L6 11.5z" fill="currentColor" opacity="0.8"/>
    </svg>
  ),
  culture: (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1C4.7 1 2 3.7 2 7s6 8 6 8 6-4.7 6-8-2.7-6-6-6zm0 2c.8 0 1.5.3 2 .8L8 6 6 3.8C6.5 3.3 7.2 3 8 3z" fill="currentColor" opacity="0.8"/>
    </svg>
  ),
}

const DEFAULT_ICON = TYPE_ICONS.quote

function getTypeIcon(type) {
  return TYPE_ICONS[type] || DEFAULT_ICON
}

/**
 * SparkBar: A persistent bottom bar showing cross-domain inspiration sparks.
 *
 * Features:
 * - Fixed at bottom, above any tab bar, 44px height
 * - Glass background with top gradient border
 * - Click triggers spark-to-card conversion and navigates to detail
 * - Auto-rotates every 15 seconds
 * - Slide up/down switch animation
 * - Type-specific left icons
 * - Hover lift + brightness, press scale
 * - Left swipe to skip
 * - Shimmer loading state
 */
export default function SparkBar() {
  const navigate = useNavigate()
  const currentSpark = useSparkStore(s => s.currentSpark)
  const isGenerating = useSparkStore(s => s.isGenerating)
  const initSparks = useSparkStore(s => s.initSparks)
  const nextSpark = useSparkStore(s => s.nextSpark)
  const sparkToCard = useSparkStore(s => s.sparkToCard)
  const startRotation = useSparkStore(s => s.startRotation)
  const stopRotation = useSparkStore(s => s.stopRotation)
  const setProfileGetter = useSparkStore(s => s.setProfileGetter)
  const activeProfile = useProfileStore(s => s.activeProfile)

  const barRef = useRef(null)
  const touchStartRef = useRef({ x: 0, y: 0, time: 0 })
  const [animState, setAnimState] = useState('idle') // idle | exiting | entering
  const [displaySpark, setDisplaySpark] = useState(currentSpark)
  const [isConverting, setIsConverting] = useState(false)
  const prevSparkIdRef = useRef(null)

  // Initialize sparks on mount
  useEffect(() => {
    setProfileGetter(() => activeProfile)
    initSparks()
    startRotation(15000)

    return () => {
      stopRotation()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Keep profile getter in sync
  useEffect(() => {
    setProfileGetter(() => activeProfile)
  }, [activeProfile, setProfileGetter])

  // Handle spark transitions with animation
  useEffect(() => {
    const newId = currentSpark?.id || null

    if (newId && newId !== prevSparkIdRef.current) {
      if (prevSparkIdRef.current && displaySpark) {
        // Animate out the old spark
        setAnimState('exiting')
        const exitTimer = setTimeout(() => {
          setDisplaySpark(currentSpark)
          setAnimState('entering')
          const enterTimer = setTimeout(() => {
            setAnimState('idle')
          }, 300)
          return () => clearTimeout(enterTimer)
        }, 200)
        prevSparkIdRef.current = newId
        return () => clearTimeout(exitTimer)
      } else {
        // First spark — just show it
        setDisplaySpark(currentSpark)
        setAnimState('entering')
        prevSparkIdRef.current = newId
        const enterTimer = setTimeout(() => setAnimState('idle'), 300)
        return () => clearTimeout(enterTimer)
      }
    }
  }, [currentSpark]) // eslint-disable-line react-hooks/exhaustive-deps

  // Handle tap — convert spark to card and navigate
  const handleClick = useCallback(async () => {
    if (!displaySpark || isConverting) return

    setIsConverting(true)
    try {
      const card = await sparkToCard(displaySpark.id)
      if (card) {
        stopRotation()
        navigate(`/card/${card.id}`, { state: { card } })
      }
    } catch (err) {
      console.error('Failed to convert spark to card:', err)
    } finally {
      setIsConverting(false)
    }
  }, [displaySpark, isConverting, sparkToCard, navigate, stopRotation])

  // Handle swipe left to skip
  const handleTouchStart = useCallback((e) => {
    const touch = e.touches[0]
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    }
  }, [])

  const handleTouchEnd = useCallback((e) => {
    const touch = e.changedTouches[0]
    const { x, time } = touchStartRef.current
    const dx = touch.clientX - x
    const dt = Date.now() - time

    // Swipe left: fast horizontal swipe (> 50px, < 400ms)
    if (dx < -50 && dt < 400) {
      nextSpark()
    }
  }, [nextSpark])

  // Resume rotation when returning from detail page
  useEffect(() => {
    const handleFocus = () => startRotation(15000)
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [startRotation])

  const icon = displaySpark ? getTypeIcon(displaySpark.type) : DEFAULT_ICON
  const animClass = animState === 'exiting'
    ? 'spark-bar__content--exit'
    : animState === 'entering'
      ? 'spark-bar__content--enter'
      : ''

  return (
    <div
      ref={barRef}
      className={`spark-bar ${isConverting ? 'spark-bar--converting' : ''}`}
      onClick={handleClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      role="button"
      tabIndex={0}
      aria-label={
        displaySpark
          ? `灵感火花：${displaySpark.content} —— ${displaySpark.source}`
          : '加载灵感中'
      }
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleClick()
        }
      }}
    >
      {/* Top gradient border */}
      <div className="spark-bar__border" />

      <div className="spark-bar__inner">
        {/* Type icon */}
        <span className={`spark-bar__icon ${animState === 'entering' ? 'spark-bar__icon--bounce' : ''}`}>
          {isGenerating && !displaySpark ? (
            <span className="spark-bar__icon-loading" />
          ) : (
            icon
          )}
        </span>

        {/* Content */}
        <span className={`spark-bar__content ${animClass}`}>
          {isGenerating && !displaySpark ? (
            <span className="spark-bar__shimmer" aria-hidden="true">
              <span className="spark-bar__shimmer-line" style={{ width: '45%' }} />
              <span className="spark-bar__shimmer-line spark-bar__shimmer-line--short" style={{ width: '20%' }} />
            </span>
          ) : displaySpark ? (
            <>
              <span className="spark-bar__text">"{displaySpark.content}"</span>
              <span className="spark-bar__dash">&nbsp;&mdash;&nbsp;</span>
              <span className="spark-bar__source">{displaySpark.source}</span>
            </>
          ) : null}
        </span>

        {/* Arrow icon */}
        <span className="spark-bar__arrow">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </span>
      </div>
    </div>
  )
}
