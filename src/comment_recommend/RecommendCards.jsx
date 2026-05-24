import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCommentStore } from './CommentStore.js'
import { truncateText } from '../common/utils/formatters.js'
import './comment.css'

/**
 * RecommendCards - Displays AI-generated recommendation cards that spring up
 * from the bottom with staggered delay.
 *
 * Props:
 *   recommendations - Array of recommendation card objects
 *   onNavigate      - Called with the recommendation card when user clicks "去看看"
 *   onDismiss       - Called when all recommendations are dismissed
 *   autoDismissMs   - Milliseconds before auto-dismiss (default 10000)
 */
export function RecommendCards({
  recommendations = [],
  onNavigate,
  onDismiss,
  autoDismissMs = 10000,
}) {
  const [dismissed, setDismissed] = useState(new Set())
  const [allDismissed, setAllDismissed] = useState(false)
  const timerRef = useRef(null)
  const navigate = useNavigate()

  const removeRecommendation = useCommentStore((s) => s.removeRecommendation)

  // Auto-dismiss after timeout
  useEffect(() => {
    if (recommendations.length === 0) return

    timerRef.current = setTimeout(() => {
      handleDismissAll()
    }, autoDismissMs)

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [recommendations.length, autoDismissMs])

  // Check if all cards dismissed
  useEffect(() => {
    if (recommendations.length > 0 && dismissed.size >= recommendations.length) {
      setAllDismissed(true)
      const timer = setTimeout(() => onDismiss?.(), 400)
      return () => clearTimeout(timer)
    }
  }, [dismissed.size, recommendations.length, onDismiss])

  const handleDismiss = useCallback(
    (recId, cardId) => {
      setDismissed((prev) => {
        const next = new Set(prev)
        next.add(recId)
        return next
      })
      removeRecommendation(cardId, recId)
    },
    [removeRecommendation]
  )

  const handleNavigate = useCallback(
    (rec) => {
      // Cancel the auto-dismiss timer
      if (timerRef.current) clearTimeout(timerRef.current)

      // Navigate to card detail page
      navigate(`/card/${rec.id}`)
      onNavigate?.(rec)
      onDismiss?.()
    },
    [navigate, onNavigate, onDismiss]
  )

  const handleDismissAll = useCallback(() => {
    recommendations.forEach((rec) => {
      if (!dismissed.has(rec.id)) {
        setDismissed((prev) => {
          const next = new Set(prev)
          next.add(rec.id)
          return next
        })
      }
    })
  }, [recommendations, dismissed])

  if (allDismissed || recommendations.length === 0) return null

  const visibleRecs = recommendations.filter((r) => !dismissed.has(r.id))

  return (
    <div className="cr-rec-container">
      {/* Header */}
      {visibleRecs.length > 0 && (
        <div className="cr-rec-header">
          <span className="cr-rec-header__text">AI为你找到了新发现</span>
        </div>
      )}

      {/* Cards */}
      {recommendations.map((rec) => (
        <RecommendCard
          key={rec.id}
          rec={rec}
          isDismissed={dismissed.has(rec.id)}
          onDismiss={() => handleDismiss(rec.id, rec.cardId)}
          onNavigate={() => handleNavigate(rec)}
        />
      ))}
    </div>
  )
}

/**
 * A single recommendation card.
 */
function RecommendCard({ rec, isDismissed, onDismiss, onNavigate }) {
  const summary = truncateText(rec.summary, 120)
  const domains = rec.sourceDomains || []
  const primaryDomain = domains[0] || ''
  const crossDomain = domains.slice(1).join(' × ') || ''

  return (
    <div className={`cr-rec-card ${isDismissed ? 'cr-rec-card--dismissing' : ''}`}>
      {/* Close button */}
      <button className="cr-rec-card__close" onClick={onDismiss} aria-label="关闭推荐">
        ✕
      </button>

      {/* Reason tag */}
      {rec.reasonLabel && (
        <div className="cr-rec-card__reason">{rec.reasonLabel}</div>
      )}

      {/* Title */}
      <h4 className="cr-rec-card__title">{rec.title}</h4>

      {/* Summary */}
      <p className="cr-rec-card__summary">{summary}</p>

      {/* Footer: cross-domain tags + action */}
      <div className="cr-rec-card__footer">
        <div className="cr-rec-card__tags">
          {primaryDomain && (
            <span className="cr-rec-card__domain-tag cr-rec-card__domain-tag--primary">
              {primaryDomain}
            </span>
          )}
          {crossDomain && (
            <span className="cr-rec-card__domain-tag">
              {crossDomain}
            </span>
          )}
        </div>

        <button className="cr-rec-card__action" onClick={onNavigate}>
          去看看 →
        </button>
      </div>

      {/* Auto-dismiss timer bar */}
      <div className="cr-rec-card__timer" />
    </div>
  )
}
