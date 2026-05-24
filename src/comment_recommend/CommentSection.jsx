import React, { useState, useRef, useCallback, useEffect } from 'react'
import { useCommentStore } from './CommentStore.js'
import { RecommendCards } from './RecommendCards.jsx'
import { formatTimestamp } from '../common/utils/formatters.js'
import { recordExploration } from '../enhancements/agent_memory/AgentMemory.js'
import './comment.css'

const MAX_CHARS = 200

/**
 * CommentSection - Bottom slide-up panel for commenting on a card.
 *
 * Props:
 *   cardId  - ID of the card being commented on
 *   card    - Full card object (needed for recommendation generation)
 *   profile - User profile (needed for recommendation generation)
 *   isOpen  - Whether the panel is open
 *   onClose - Callback to close the panel
 */
export function CommentSection({ cardId, card, profile, isOpen, onClose }) {
  const [inputValue, setInputValue] = useState('')
  const [sending, setSending] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showRecommendations, setShowRecommendations] = useState(false)
  const [dragStartY, setDragStartY] = useState(null)

  const listRef = useRef(null)
  const inputRef = useRef(null)

  const {
    addComment,
    getCommentsForCard,
    getRecommendationsForCard,
    generateRecommendation,
    isRecommending,
  } = useCommentStore()

  const comments = getCommentsForCard(cardId)
  const recommendations = getRecommendationsForCard(cardId)

  // Auto-scroll to newest comment when panel opens or comments change
  useEffect(() => {
    if (isOpen && listRef.current) {
      listRef.current.scrollTop = 0
    }
  }, [isOpen, comments.length])

  // Focus input when panel opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      const timer = setTimeout(() => inputRef.current?.focus(), 350)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const charCount = inputValue.length
  const isOverLimit = charCount > MAX_CHARS
  const canSend = charCount > 0 && !isOverLimit && !sending

  // ---- Handlers ----

  const handleSend = useCallback(async () => {
    if (!canSend) return

    const content = inputValue.trim()
    setInputValue('')
    setSending(true)

    const comment = addComment(cardId, content)

    // Record to Agent Memory
    if (card) {
      recordExploration(card, 'commented', { comment: content })
    }

    // Show checkmark success animation
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 800)

    // Generate recommendation after a brief delay
    setTimeout(async () => {
      try {
        await generateRecommendation(cardId, comment, card, profile)
        setShowRecommendations(true)
      } catch {
        // Recommendation generation failure is non-blocking
      }
      setSending(false)
    }, 600)
  }, [canSend, inputValue, addComment, cardId, card, profile, generateRecommendation])

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  const handleOverlayClick = useCallback(() => {
    onClose?.()
  }, [onClose])

  // ---- Drag-to-close ----

  const handleTouchStart = useCallback((e) => {
    setDragStartY(e.touches[0].clientY)
  }, [])

  const handleTouchMove = useCallback(
    (e) => {
      if (dragStartY === null) return
      const delta = e.touches[0].clientY - dragStartY
      if (delta > 80) {
        setDragStartY(null)
        onClose?.()
      }
    },
    [dragStartY, onClose]
  )

  const handleTouchEnd = useCallback(() => {
    setDragStartY(null)
  }, [])

  // ---- Render ----

  return (
    <>
      {/* Glass overlay */}
      <div
        className={`cr-overlay ${isOpen ? 'cr-overlay--visible' : ''}`}
        onClick={handleOverlayClick}
      />

      {/* Slide-up panel */}
      <div
        className={`cr-panel ${isOpen ? 'cr-panel--open' : ''}`}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Drag handle */}
        <div className="cr-drag-handle" />

        {/* Header */}
        <div className="cr-header">
          <span className="cr-header__title">
            评论 {comments.length > 0 ? `(${comments.length})` : ''}
          </span>
          <button className="cr-header__close" onClick={onClose} aria-label="关闭评论">
            ✕
          </button>
        </div>

        {/* Comment list */}
        <div className="cr-list" ref={listRef}>
          {comments.length === 0 && !sending && !isRecommending ? (
            <div className="cr-list__empty">
              <span className="cr-list__empty-icon">💬</span>
              <span>暂无评论，来说点什么吧</span>
            </div>
          ) : (
            <>
              {/* AI loading indicator when generating */}
              {(sending || isRecommending) && (
                <div className="cr-ai-loading">
                  <span className="cr-ai-loading__dot" />
                  <span className="cr-ai-loading__dot" />
                  <span className="cr-ai-loading__dot" />
                  <span>AI 正在理解你的想法...</span>
                </div>
              )}

              {comments.map((comment) => (
                <CommentItem key={comment.id} comment={comment} />
              ))}
            </>
          )}
        </div>

        {/* Input area */}
        <div className="cr-input-area" style={{ position: 'relative' }}>
          {/* Send success checkmark */}
          {showSuccess && (
            <div className="cr-send-success">✓</div>
          )}

          <div className="cr-input-wrapper">
            <textarea
              ref={inputRef}
              className="cr-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="写下你的想法..."
              rows={1}
              maxLength={MAX_CHARS + 20}
            />
            <span
              className={`cr-char-count ${
                isOverLimit
                  ? 'cr-char-count--full'
                  : charCount > MAX_CHARS * 0.8
                  ? 'cr-char-count--warning'
                  : ''
              }`}
            >
              {charCount}/{MAX_CHARS}
            </span>
            <button
              className={`cr-send-btn ${canSend ? 'cr-send-btn--active' : ''}`}
              onClick={handleSend}
              disabled={!canSend}
              aria-label="发送评论"
            >
              ➤
            </button>
          </div>
        </div>
      </div>

      {/* Recommendation cards overlay */}
      {showRecommendations && recommendations.length > 0 && (
        <RecommendCards
          recommendations={recommendations}
          onNavigate={(rec) => {
            setShowRecommendations(false)
            // Navigation is handled by the caller via react-router
            return rec
          }}
          onDismiss={() => setShowRecommendations(false)}
          autoDismissMs={10000}
        />
      )}
    </>
  )
}

/**
 * Single comment display item.
 */
function CommentItem({ comment }) {
  return (
    <div className="cr-comment">
      <p className="cr-comment__content">{comment.content}</p>
      <div className="cr-comment__meta">
        <span className="cr-comment__time">{formatTimestamp(comment.createdAt)}</span>
        {comment.hasRecommendation && (
          <span className="cr-comment__rec-badge">
            ✦ AI生成了新推荐
          </span>
        )}
      </div>
    </div>
  )
}
