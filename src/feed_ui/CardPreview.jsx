import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Tag } from '../common/components/Tag'
import { truncateText } from '../common/utils/formatters'
import { DOMAIN_COLORS, DEFAULT_DOMAIN_COLOR } from '../common/utils/constants'

export function CardPreview({ card, onClick, size = 'large' }) {
  const navigate = useNavigate()
  const [isPressed, setIsPressed] = useState(false)

  if (!card) return null

  const {
    id,
    title,
    summary,
    sourceDomains = [],
    tags = [],
    noveltyScore,
    coverGradient,
  } = card

  // Build cross-domain tag text
  const safeDomains = sourceDomains.map(d => typeof d === 'string' ? d : String(d?.domain || d || ''))
  const crossDomainTag =
    safeDomains.length >= 2
      ? `${safeDomains[0]} × ${safeDomains[1]}`
      : safeDomains[0] || ''

  // Gradient: use card's coverGradient or derive from domains
  const gradient =
    coverGradient ||
    (safeDomains.length >= 2
      ? `linear-gradient(135deg, ${(DOMAIN_COLORS[safeDomains[0]] || DEFAULT_DOMAIN_COLOR).from}, ${(DOMAIN_COLORS[safeDomains[1]] || DEFAULT_DOMAIN_COLOR).to})`
      : 'var(--gradient-primary)')

  const isSmall = size === 'small'

  const handleClick = useCallback(() => {
    if (onClick) {
      onClick(card)
    } else {
      navigate(`/card/${id}`)
    }
  }, [onClick, card, navigate, id])

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleClick()
      }
    },
    [handleClick]
  )

  // Map novelty score to Tag theme
  const scoreTheme = noveltyScore >= 8 ? 'gold' : noveltyScore >= 5 ? 'accent' : 'secondary'

  // Title and summary truncation
  const displayTitle = isSmall ? truncateText(title, 30) : title
  const displaySummary = truncateText(summary, isSmall ? 40 : 100)

  // Tags to show (limit for small), ensure all tags are strings
  const safeTags = tags.map(t => typeof t === 'string' ? t : String(t ?? ''))
  const displayTags = isSmall ? safeTags.slice(0, 2) : safeTags.slice(0, 5)

  return (
    <article
      className={`card-preview card-preview--${size} ${isPressed ? 'card-preview--pressed' : ''}`}
      style={{
        background: isSmall ? undefined : gradient,
        '--card-gradient': gradient,
      }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
      role="button"
      tabIndex={0}
      aria-label={title}
    >
      {/* Gradient overlay for small cards */}
      {isSmall && (
        <div className="card-preview__gradient-bar" style={{ background: gradient }} />
      )}

      {/* Cross-domain badge */}
      <span className="card-preview__cross-domain">{crossDomainTag}</span>

      {/* Title */}
      <h3
        className="card-preview__title"
        style={{
          display: '-webkit-box',
          WebkitLineClamp: isSmall ? 1 : 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {displayTitle}
      </h3>

      {/* Summary */}
      {!isSmall && (
        <p
          className="card-preview__summary"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {displaySummary}
        </p>
      )}

      {/* Bottom row: tags + novelty */}
      <div className="card-preview__footer">
        <div className="card-preview__tags">
          {displayTags.map((tag, i) => (
            <Tag key={i} theme={i % 2 === 0 ? 'primary' : 'secondary'} small>
              {tag.startsWith('#') ? tag : `#${tag}`}
            </Tag>
          ))}
        </div>

        {typeof noveltyScore === 'number' && (
          <div className="card-preview__novelty" title={`新颖度 ${noveltyScore}/10`}>
            <svg
              className="card-preview__sparkle"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
            </svg>
            <Tag theme={scoreTheme} small>
              {noveltyScore}
            </Tag>
          </div>
        )}
      </div>

      {/* Glass overlay for large cards */}
      {!isSmall && <div className="card-preview__glass-overlay" />}
    </article>
  )
}
