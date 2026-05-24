import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { DOMAIN_COLORS, DEFAULT_DOMAIN_COLOR } from '../common/utils/constants.js'
import { truncateText } from '../common/utils/formatters.js'
import { getCardGradient } from '../card_engine/cardTemplates.js'

/**
 * RelatedCards - Horizontal scroll section showing 2-3 related cards.
 *
 * @param {object} props
 * @param {Array} props.cards - Array of card objects with at least: id, title, summary, sourceDomains
 */
export default function RelatedCards({ cards = [] }) {
  const navigate = useNavigate()

  // Filter to max 3 cards
  const displayCards = useMemo(() => cards.slice(0, 3), [cards])

  if (displayCards.length === 0) return null

  const handleCardClick = (cardId) => {
    navigate(`/card/${cardId}`)
  }

  return (
    <div className="detail-related detail-section-fadein" style={{ animationDelay: '0.6s' }}>
      <h3 className="detail-related__heading">你可能也想知道</h3>

      <div className="detail-related__scroll">
        {displayCards.map((card) => {
          if (card.isLoading) {
            return (
              <div
                key={card.id}
                className="detail-related-card detail-related-card--loading"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '16px var(--spacing-md)',
                  background: 'var(--glass-bg)',
                  border: '1px dashed var(--glass-border)',
                  cursor: 'default',
                  minHeight: 110,
                  textAlign: 'center',
                  gap: 8,
                }}
              >
                {/* Micro spinning ring */}
                <div style={{
                  width: 24,
                  height: 24,
                  border: '2.5px solid rgba(233, 105, 80, 0.1)',
                  borderTopColor: 'var(--color-primary)',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                }} />
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                  {card.title}
                </div>
                <div style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', lineHeight: 1.3 }}>
                  {card.summary}
                </div>
              </div>
            )
          }

          const gradient = getCardGradient(
            card.sourceDomains?.[0],
            card.sourceDomains?.[1]
          )
          const summary = truncateText(card.summary || card.crossDomainInsight || '', 60)

          return (
            <div
              key={card.id}
              className="detail-related-card"
              onClick={() => handleCardClick(card.id)}
              role="button"
              tabIndex={0}
              aria-label={`查看卡片: ${card.title}`}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  handleCardClick(card.id)
                }
              }}
            >
              <div
                className="detail-related-card__bar"
                style={{ background: gradient }}
              />
              <div className="detail-related-card__body">
                <div className="detail-related-card__title">{card.title}</div>
                <div className="detail-related-card__summary">{summary}</div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
