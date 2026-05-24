import React, { useState, useCallback, useRef } from 'react'
import { SeeYouTimer } from '../enhancements/see_you_timer/SeeYouTimer.jsx'

export default function ActionBar({
  liked = false,
  bookmarked = false,
  onLike,
  onBookmark,
  onCommentOpen,
  shareText = '',
  card = null,
}) {
  const [showToast, setShowToast] = useState(false)
  const [toastText, setToastText] = useState('')
  const [showParticles, setShowParticles] = useState(false)
  const toastTimerRef = useRef(null)

  // Toast helper
  const flashToast = useCallback((text) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToastText(text)
    setShowToast(true)
    toastTimerRef.current = setTimeout(() => setShowToast(false), 1800)
  }, [])

  // Like with particle burst
  const handleLike = useCallback(() => {
    if (!liked) {
      setShowParticles(true)
      setTimeout(() => setShowParticles(false), 800)
    }
    onLike?.()
  }, [liked, onLike])

  // Share: copy summary to clipboard
  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      flashToast('已复制到剪贴板')
    } catch {
      // Fallback for insecure contexts
      const textarea = document.createElement('textarea')
      textarea.value = shareText
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      flashToast('已复制到剪贴板')
    }
  }, [shareText, flashToast])

  // Copy: same clipboard behavior
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      flashToast('已复制到剪贴板')
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = shareText
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      flashToast('已复制到剪贴板')
    }
  }, [shareText, flashToast])

  // Particle offsets for the heart burst effect
  const particles = [
    { tx: '-16px', ty: '-20px', delay: '0ms' },
    { tx: '14px', ty: '-22px', delay: '50ms' },
    { tx: '-22px', ty: '-10px', delay: '30ms' },
    { tx: '20px', ty: '-12px', delay: '70ms' },
    { tx: '-8px', ty: '-26px', delay: '40ms' },
    { tx: '10px', ty: '-24px', delay: '60ms' },
  ]

  return (
    <>
      <div className="detail-action-bar">
        {/* Left: comment trigger */}
        <div className="detail-action-bar__left">
          <button
            className="detail-action-bar__comment-trigger"
            onClick={onCommentOpen}
            aria-label="打开评论"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>说点什么...</span>
          </button>
        </div>

        {/* Right: action buttons */}
        <div className="detail-action-bar__right">
          {/* Like */}
          <button
            className={`detail-action-btn ${liked ? 'detail-action-btn--liked' : ''}`}
            onClick={handleLike}
            aria-label={liked ? '取消点赞' : '点赞'}
          >
            <span className="detail-action-btn__icon">
              {liked ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              ) : (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              )}
            </span>
            {/* Particle burst on like */}
            {showParticles && (
              <span className="detail-like-particles">
                {particles.map((p, i) => (
                  <span
                    key={i}
                    className="detail-like-particle"
                    style={{
                      '--tx': p.tx,
                      '--ty': p.ty,
                      animationDelay: p.delay,
                    }}
                  />
                ))}
              </span>
            )}
          </button>

          {/* Bookmark */}
          <button
            className={`detail-action-btn ${bookmarked ? 'detail-action-btn--bookmarked' : ''}`}
            onClick={onBookmark}
            aria-label={bookmarked ? '取消收藏' : '收藏'}
          >
            <span className="detail-action-btn__icon">
              {bookmarked ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="none">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              )}
            </span>
          </button>

          {/* Share */}
          <button
            className="detail-action-btn"
            onClick={handleShare}
            aria-label="分享"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
          </button>

          {/* SeeYouTimer */}
          {card && (
            <SeeYouTimer
              card={card}
              onComplete={(record) => {
                flashToast(`将在${record?.timerType === '5min' ? '5分钟' : record?.timerType === '30min' ? '30分钟' : '3天'}后再见`)
              }}
            />
          )}

          {/* Copy */}
          <button
            className="detail-action-btn"
            onClick={handleCopy}
            aria-label="复制"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Toast notification */}
      <div className={`detail-toast ${showToast ? 'detail-toast--visible' : ''}`}>
        {toastText}
      </div>
    </>
  )
}
