import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Loading } from '../common/components/Loading.jsx'
import { getCardGradient, getCardEmoji } from '../card_engine/cardTemplates.js'
import ContentRenderer from './ContentRenderer.jsx'
import ActionBar from './ActionBar.jsx'
import RelatedCards from './RelatedCards.jsx'
import { CommentSection } from '../comment_recommend/CommentSection.jsx'
import './detail.css'

import { useCardStore } from '../card_engine/CardStore.js'
import { useProfileStore } from '../user_profile/ProfileStore.js'
import { recordExploration } from '../enhancements/agent_memory/AgentMemory.js'

/**
 * Hero section for the detail page.
 * Renders the gradient background, cross-domain tag, title, subtitle,
 * and the insight quote.
 */
function HeroSection({ card, gradient }) {
  const domainA = card.sourceDomains?.[0] || ''
  const domainB = card.sourceDomains?.[1] || ''
  const emojiA = getCardEmoji(domainA)
  const emojiB = getCardEmoji(domainB)

  return (
    <div className="detail-hero">
      {/* Gradient background */}
      <div className="detail-hero__bg" style={{ background: gradient }} />

      <div className="detail-hero__content">
        {/* Cross-domain tag */}
        {domainA && domainB && (
          <div className="detail-hero__cross-tag">
            <span>{emojiA}</span>
            <span>{domainA}</span>
            <span style={{ opacity: 0.6 }}>&times;</span>
            <span>{emojiB}</span>
            <span>{domainB}</span>
          </div>
        )}

        {/* Title */}
        <h1 className="detail-hero__title">{card.title}</h1>

        {/* Subtitle */}
        {card.subtitle && (
          <p className="detail-hero__subtitle">{card.subtitle}</p>
        )}

        {/* Insight quote */}
        {card.crossDomainInsight && (
          <div className="detail-hero__insight">
            <p className="detail-hero__insight-text">{card.crossDomainInsight}</p>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * DetailPage - Full card detail view.
 *
 * Layout:
 *   - Fixed top nav (glass on scroll, transparent over hero)
 *   - Reading progress bar
 *   - Hero section with gradient + card meta
 *   - ContentRenderer (markdown)
 *   - Tag bar
 *   - "详细了解" button -> graph page
 *   - RelatedCards horizontal scroll
 *   - Fixed bottom ActionBar
 */
export default function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const store = useCardStore()
  const card = store.getCardById(id)

  // Local interaction state (also synced to store when available)
  const [liked, setLiked] = useState(card?.liked || false)
  const [bookmarked, setBookmarked] = useState(card?.bookmarked || false)
  const [commentOpen, setCommentOpen] = useState(false)

  // Scroll state
  const [scrollY, setScrollY] = useState(0)
  const [progress, setProgress] = useState(0)
  const contentRef = useRef(null)

  // Derive gradient from card domains
  const gradient = useMemo(() => {
    if (card?.coverGradient) return card.coverGradient
    return getCardGradient(card?.sourceDomains?.[0], card?.sourceDomains?.[1])
  }, [card])

  // Whether nav should switch to glass mode
  const navSolid = scrollY > 200

  // Whether to show title in nav (after hero collapses)
  const showNavTitle = scrollY > 260

  const activeProfile = useProfileStore(state => state.activeProfile)
  const handledIdRef = useRef(null)

  // Mark card as viewed, record in memory, fetch full content, and evolve recommendations (once per card ID)
  useEffect(() => {
    if (card && handledIdRef.current !== id) {
      handledIdRef.current = id
      
      store.markCardViewed?.(id)
      
      // Save exploration to personal trace memory
      recordExploration(card, 'viewed')
      
      // Fetch full content asynchronously in background (instant nav!)
      store.fetchFullContent(id)
      
      // Dynamically evolve recommendations when entering a card details view
      if (activeProfile) {
        store.evolveRecommendations(activeProfile, id)
      }
    }
  }, [id, card, activeProfile, store])

  // Scroll handler: update scrollY + reading progress
  const handleScroll = useCallback(() => {
    const y = window.scrollY
    setScrollY(y)

    // Reading progress
    const docHeight = document.documentElement.scrollHeight - window.innerHeight
    if (docHeight > 0) {
      setProgress(Math.min((y / docHeight) * 100, 100))
    }
  }, [])

  useEffect(() => {
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [handleScroll])

  // --- Action handlers ---
  const handleBack = useCallback(() => {
    navigate(-1)
  }, [navigate])

  const handleShare = useCallback(async () => {
    const text = card ? `${card.title}\n${card.summary || ''}` : ''
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard not available; ActionBar handles its own toast
    }
  }, [card])

  const handleLike = useCallback(() => {
    setLiked((prev) => !prev)
  }, [])

  const handleBookmark = useCallback(() => {
    setBookmarked((prev) => !prev)
  }, [])

  const handleCommentOpen = useCallback(() => {
    setCommentOpen(true)
  }, [])

  const handleExplore = useCallback(() => {
    if (card) {
      navigate(`/graph?topic=${encodeURIComponent(card.title)}`)
    }
  }, [card, navigate])

  // Share text for ActionBar clipboard operations
  const shareText = useMemo(() => {
    if (!card) return ''
    return `${card.title}\n\n${card.summary || card.crossDomainInsight || ''}`
  }, [card])

  // Related cards: dynamically chosen from the store's evolved recommendations (cached seen/unseen candidates)
  const relatedCards = useMemo(() => {
    const ids = store.recommendedCards || []
    return ids
      .map(rid => store.getCardById(rid))
      .filter(c => c && c.id !== id)
      .slice(0, 3)
  }, [store.recommendedCards, id, store])

  // --- Loading state ---
  if (!card) {
    return (
      <div className="detail-loading">
        <Loading type="spinner" size="lg" text="加载卡片..." />
      </div>
    )
  }

  return (
    <div className="detail-page detail-page--enter">
      {/* Reading progress bar */}
      <div
        className="detail-progress-bar"
        style={{ width: `${progress}%` }}
      />

      {/* Top navigation */}
      <nav
        className={`detail-nav ${navSolid ? 'detail-nav--glass' : 'detail-nav--transparent'}`}
        aria-label="卡片详情导航"
      >
        <button
          className="detail-nav__back"
          onClick={handleBack}
          aria-label="返回"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <span className={`detail-nav__title ${showNavTitle ? 'detail-nav__title--visible' : ''}`}>
          {card.title}
        </span>

        <button
          className="detail-nav__share"
          onClick={handleShare}
          aria-label="分享"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
            <polyline points="16 6 12 2 8 6" />
            <line x1="12" y1="2" x2="12" y2="15" />
          </svg>
        </button>
      </nav>

      {/* Hero section */}
      <HeroSection card={card} gradient={gradient} />

      {/* Main content */}
      <div ref={contentRef}>
        {(!card.fullContent || card.fullContent.length < 200 || card.fullContent.includes('正在生成')) ? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            padding: '60px var(--spacing-lg)', gap: 16, color: 'var(--color-text-secondary)',
            background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-lg)', margin: 'var(--spacing-md) var(--spacing-lg)'
          }}>
            <Loading size="lg" text="AI 正在展开丰富内容..." />
            <span style={{ fontSize: '0.8rem', opacity: 0.7 }}>探索微观与宏观之间的隐秘共鸣...</span>
          </div>
        ) : (
          <ContentRenderer
            content={card.fullContent}
            insightQuote={card.crossDomainInsight}
            sourceDomains={card.sourceDomains}
          />
        )}
      </div>

      {/* Content wrapper for tags, explore button, and related cards */}
      <div className="detail-content-wrapper">
        {/* Tags */}
        {card.tags?.length > 0 && (
          <div
            className="detail-tags detail-section-fadein"
            style={{ animationDelay: '0.4s' }}
          >
            {card.tags.map((tag, i) => (
              <span key={i} className="detail-tag">
                {tag.startsWith('#') ? tag : `#${tag}`}
              </span>
            ))}
          </div>
        )}

        {/* Explore button */}
        <button
          className="detail-explore-btn detail-section-fadein"
          style={{ animationDelay: '0.45s' }}
          onClick={handleExplore}
        >
          <span className="detail-explore-btn__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <span className="detail-explore-btn__text">详细了解</span>
        </button>
      </div>

      {/* Related cards */}
      <div className="detail-content-wrapper">
        <RelatedCards cards={relatedCards} />
      </div>

      {/* Fixed bottom action bar */}
      <ActionBar
        liked={liked}
        bookmarked={bookmarked}
        onLike={handleLike}
        onBookmark={handleBookmark}
        onCommentOpen={handleCommentOpen}
        shareText={shareText}
        card={card}
      />

      {/* Comment section slide-up panel */}
      <CommentSection
        cardId={card.id}
        card={card}
        profile={null}
        isOpen={commentOpen}
        onClose={() => setCommentOpen(false)}
      />
    </div>
  )
}
