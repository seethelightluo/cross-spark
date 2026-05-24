import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { create } from 'zustand'
import { Loading } from '../common/components/Loading'
import { useAnimation } from '../common/hooks/useAnimation'
import { useIntersection } from '../common/hooks/useIntersection'
import { SwipeContainer } from './SwipeContainer'
import { CardPreview } from './CardPreview'
import SparkBar from '../sparking/SparkBar.jsx'
import { WelcomeBack } from '../enhancements/agent_memory/WelcomeBack.jsx'
import './feed.css'

// ---------------------------------------------------------------------------
// Minimal store hooks — import from their real modules once those exist.
// Until then, we reference them via dynamic import so the file compiles today
// and works correctly once the stores land.
// ---------------------------------------------------------------------------
let _cardStore = null
let _profileStore = null

/**
 * Lazy-load the real stores.  Fallback to a lightweight mock when the module
 * hasn't been created yet, so FeedPage is testable in isolation.
 */
async function loadStores() {
  try {
    const cs = await import('../card_engine/CardStore.js')
    _cardStore = cs.useCardStore || cs.default
  } catch {
    // Mock store — mimics the public surface described in card_engine_plan.md
    _cardStore = create((set, get) => ({
      cards: new Map(),
      feedCards: [],
      recommendedCards: [],
      isGenerating: false,
      generationQueue: [],

      generateFeedCards: async () => {
        set({ isGenerating: true })
        await new Promise((r) => setTimeout(r, 1500))
        const mock = Array.from({ length: 9 }, (_, i) => ({
          id: `mock-${Date.now()}-${i}`,
          title: [
            '当 AI 遇见芯片：半导体设计的新范式',
            '游戏引擎如何推动建筑可视化革命',
            '金融量化模型中的音乐节奏密码',
            '太空探索中的 AI 自主决策系统',
            '心理学视角下的用户体验设计',
            '从围棋到哲学：博弈论中的东方智慧',
            '基因编辑与 AI：生命科学的新交叉',
            '城市交通网络与神经网络的结构共鸣',
            '摄影构图中的黄金分割与分形几何',
          ][i],
          summary:
            '跨领域的洞察正在重新定义行业边界。当两个看似毫不相干的领域碰撞，往往能迸发出最具颠覆性的创新。本文深入探讨两者之间的深层关联与未来可能性。',
          sourceDomains: [
            ['人工智能', '芯片'],
            ['游戏', '建筑'],
            ['金融', '音乐'],
            ['太空探索', '人工智能'],
            ['心理学', '设计'],
            ['体育', '哲学'],
            ['科学', '人工智能'],
            ['人工智能', '建筑'],
            ['摄影', '科学'],
          ][i],
          tags: [
            ['AI芯片', '半导体', '创新'],
            ['游戏引擎', '可视化', '建筑'],
            ['量化交易', '音乐', '数据'],
            ['太空', 'AI', '自主系统'],
            ['心理学', 'UX', '设计思维'],
            ['围棋', '博弈论', '哲学'],
            ['基因编辑', 'AI', '生命科学'],
            ['交通', '神经网络', '城市'],
            ['摄影', '数学', '分形'],
          ][i],
          noveltyScore: Math.floor(Math.random() * 4) + 7,
          coverGradient: null,
          template: 'insight',
          isViewed: false,
          createdAt: Date.now() - i * 60000,
          relatedCards: [],
        }))
        const ids = mock.map((c) => c.id)
        const map = new Map(mock.map((c) => [c.id, c]))
        set({
          cards: map,
          feedCards: ids,
          recommendedCards: ids.slice(0, 3),
          isGenerating: false,
        })
        return mock
      },

      getCardById: (id) => get().cards.get(id),

      refreshRecommendations: async () => {
        set({ isGenerating: true })
        await new Promise((r) => setTimeout(r, 1000))
        const { feedCards } = get()
        if (feedCards.length >= 3) {
          const shuffled = [...feedCards].sort(() => Math.random() - 0.5)
          set({ recommendedCards: shuffled.slice(0, 3), isGenerating: false })
        } else {
          set({ isGenerating: false })
        }
      },
    }))
  }

  try {
    const ps = await import('../user_profile/ProfileStore.js')
    _profileStore = ps.useProfileStore || ps.default
  } catch {
    _profileStore = create(() => ({
      activeProfile: {
        id: 'mock-profile',
        title: '科技探索者',
        interests: [
          { domain: '人工智能', keywords: ['AI', 'Agent'], weight: 0.9 },
          { domain: '芯片', keywords: ['半导体', 'PCB'], weight: 0.7 },
          { domain: '游戏', keywords: ['引擎', '3D'], weight: 0.5 },
        ],
      },
      inputInterests: [],
    }))
  }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const PULL_THRESHOLD = 80

// ---------------------------------------------------------------------------
// FeedPage component
// ---------------------------------------------------------------------------
export default function FeedPage() {
  const navigate = useNavigate()
  const [storesReady, setStoresReady] = useState(false)
  const [isFirstLoad, setIsFirstLoad] = useState(true)
  const [showEntryAnim, setShowEntryAnim] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [pullDistance, setPullDistance] = useState(0)
  const [pullActive, setPullActive] = useState(false)

  // Store state
  const [recommendedCards, setRecommendedCards] = useState([])
  const [feedCards, setFeedCards] = useState([])
  const [getCardById, setGetCardById] = useState(() => () => null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [activeProfile, setActiveProfile] = useState(null)

  // Refs
  const scrollRef = useRef(null)
  const pullStartRef = useRef(0)
  const loadMoreTriggerRef = useRef(null)

  // Intersection for load-more
  const { ref: moreRef, isIntersecting } = useIntersection({ threshold: 0, rootMargin: '200px' })

  // Animation for "更多灵感" heading
  const { ref: sectionRef, isVisible: sectionVisible } = useAnimation({ threshold: 0.1 })

  // ---------------------------------------------------------------
  // Load stores on mount, then fetch initial data
  // ---------------------------------------------------------------
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      await loadStores()
      if (cancelled) return
      setStoresReady(true)

      // Subscribe to store slices
      const cs = _cardStore.getState()
      const ps = _profileStore.getState()
      setActiveProfile(ps.activeProfile)
      setGetCardById(() => _cardStore.getState().getCardById)
      setIsGenerating(cs.isGenerating)

      // Hydrate state for the newly active profile first!
      if (ps.activeProfile) {
        _cardStore.getState().hydrateStoreForProfile?.(ps.activeProfile.id)
      }

      const csLatest = _cardStore.getState()
      if (csLatest.feedCards.length === 0 && ps.activeProfile) {
        // First visit — generate cards
        await _cardStore.getState().generateFeedCards(ps.activeProfile)
      }

      if (cancelled) return

      const latest = _cardStore.getState()
      setRecommendedCards(latest.recommendedCards.map((id) => latest.cards.get(id)).filter(Boolean))
      setFeedCards(latest.feedCards.map((id) => latest.cards.get(id)).filter(Boolean))
      setIsGenerating(latest.isGenerating)
      setIsFirstLoad(false)

      // Entry animation finishes after cards arrive
      setTimeout(() => setShowEntryAnim(false), 600)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // ---------------------------------------------------------------
  // Subscribe to store changes after initial load
  // ---------------------------------------------------------------
  useEffect(() => {
    if (!_cardStore) return
    const unsub = _cardStore.subscribe((state) => {
      setRecommendedCards(state.recommendedCards.map((id) => state.cards.get(id)).filter(Boolean))
      setFeedCards(state.feedCards.map((id) => state.cards.get(id)).filter(Boolean))
      setIsGenerating(state.isGenerating)
    })
    return unsub
  }, [storesReady])

  // ---------------------------------------------------------------
  // Pull-to-refresh
  // ---------------------------------------------------------------
  const handleTouchStart = useCallback(
    (e) => {
      const el = scrollRef.current
      if (!el || el.scrollTop > 0) return
      const clientY = e.touches ? e.touches[0].clientY : e.clientY
      pullStartRef.current = clientY
      setPullActive(true)
    },
    []
  )

  const handleTouchMove = useCallback(
    (e) => {
      if (!pullActive) return
      const clientY = e.touches ? e.touches[0].clientY : e.clientY
      const diff = clientY - pullStartRef.current
      if (diff > 0) {
        // Apply rubber-band resistance
        const resisted = Math.pow(diff, 0.85)
        setPullDistance(Math.min(resisted, 160))
      }
    },
    [pullActive]
  )

  const handleTouchEnd = useCallback(async () => {
    if (!pullActive) return
    setPullActive(false)
    if (pullDistance >= PULL_THRESHOLD && _cardStore) {
      setIsRefreshing(true)
      await _cardStore.getState().refreshRecommendations(activeProfile)
      setIsRefreshing(false)
    }
    setPullDistance(0)
  }, [pullActive, pullDistance])

  // Mouse-based pull for desktop
  const mousePullRef = useRef({ active: false, startY: 0 })

  const handleMouseDown = useCallback(
    (e) => {
      const el = scrollRef.current
      if (!el || el.scrollTop > 0) return
      mousePullRef.current = { active: true, startY: e.clientY }
    },
    []
  )

  const handleMouseMove = useCallback((e) => {
    if (!mousePullRef.current.active) return
    const diff = e.clientY - mousePullRef.current.startY
    if (diff > 0) {
      setPullDistance(Math.min(Math.pow(diff, 0.85), 160))
    }
  }, [])

  const handleMouseUp = useCallback(async () => {
    if (!mousePullRef.current.active) return
    mousePullRef.current.active = false
    if (pullDistance >= PULL_THRESHOLD && _cardStore) {
      setIsRefreshing(true)
      await _cardStore.getState().refreshRecommendations(activeProfile)
      setIsRefreshing(false)
    }
    setPullDistance(0)
  }, [pullDistance])

  // ---------------------------------------------------------------
  // Load more (intersection observer)
  // ---------------------------------------------------------------
  useEffect(() => {
    if (!isIntersecting || !_cardStore || feedCards.length === 0) return
    // Generate more cards when scrolling to bottom
    const state = _cardStore.getState()
    if (!state.isGenerating) {
      state.generateFeedCards(_profileStore?.getState?.()?.activeProfile)
    }
  }, [isIntersecting, feedCards.length])

  // ---------------------------------------------------------------
  // Refresh button
  // ---------------------------------------------------------------
  const handleRefresh = useCallback(async () => {
    if (!_cardStore || isGenerating) return
    setIsRefreshing(true)
    await _cardStore.getState().refreshRecommendations(activeProfile)
    setIsRefreshing(false)
  }, [activeProfile, isGenerating])

  // ---------------------------------------------------------------
  // Navigate to card detail
  // ---------------------------------------------------------------
  const handleCardClick = useCallback(
    (card) => {
      if (card?.id) {
        navigate(`/card/${card.id}`)
      }
    },
    [navigate]
  )

  // ---------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------

  // First-load splash
  if (isFirstLoad && (isGenerating || !storesReady)) {
    return (
      <div className="feed-page feed-page--loading">
        <div className="feed-loading-splash">
          <div className="feed-loading-splash__icon">
            <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" r="20" stroke="var(--color-primary)" strokeWidth="2" opacity="0.3" />
              <circle cx="24" cy="24" r="20" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="40 86" className="feed-loading-splash__spinner" />
            </svg>
          </div>
          <p className="feed-loading-splash__text">正在为你生成专属推荐...</p>
          <p className="feed-loading-splash__sub">AI 正在分析你的兴趣，寻找跨域灵感</p>
        </div>
      </div>
    )
  }

  const avatarUrl = activeProfile?.avatar || null
  const profileTitle = activeProfile?.title || '未设置画像'

  return (
    <div className={`feed-page noise-bg ${showEntryAnim ? 'feed-page--entering' : ''}`}>
      {/* ---- Top Nav ---- */}
      <header className="feed-nav">
        <button className="feed-nav__avatar" onClick={() => navigate('/profile')} aria-label="用户画像">
          {avatarUrl ? (
            <img src={avatarUrl} alt={profileTitle} className="feed-nav__avatar-img" />
          ) : (
            <div className="feed-nav__avatar-placeholder">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>
          )}
        </button>

        <h1 className="feed-nav__title">发现</h1>

        <button
          className={`feed-nav__refresh ${isRefreshing ? 'feed-nav__refresh--spinning' : ''}`}
          onClick={handleRefresh}
          disabled={isGenerating || isRefreshing}
          aria-label="刷新推荐"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="23 4 23 10 17 10" />
            <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
          </svg>
        </button>
      </header>

      {/* ---- Scrollable content ---- */}
      <main
        ref={scrollRef}
        className="feed-content"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Pull-to-refresh indicator */}
        <div
          className={`feed-pull-indicator ${pullActive && pullDistance > 10 ? 'feed-pull-indicator--visible' : ''}`}
          style={{ height: pullDistance > 10 ? Math.min(pullDistance, 80) : 0 }}
        >
          <span className="feed-pull-indicator__text">
            {pullDistance >= PULL_THRESHOLD ? '松手刷新' : isRefreshing ? 'AI 正在寻找新灵感...' : '下拉刷新'}
          </span>
          {isRefreshing && (
            <Loading size="sm" />
          )}
        </div>

        {/* ---- Recommended cards (swipe) ---- */}
        <section className="feed-recommended">
          {recommendedCards.length > 0 ? (
            <SwipeContainer autoPlay>
              {recommendedCards.map((card) => (
                <CardPreview key={card.id} card={card} onClick={handleCardClick} size="large" />
              ))}
            </SwipeContainer>
          ) : (
            <div className="feed-recommended__empty">
              <Loading text="正在加载推荐..." />
            </div>
          )}
        </section>

        {/* ---- 更多灵感 section ---- */}
        <section
          ref={sectionRef}
          className={`feed-more ${sectionVisible ? 'feed-more--visible' : ''}`}
        >
          <h2 className="feed-more__heading">更多灵感</h2>

          <div className="feed-more__grid">
            {feedCards.slice(3).map((card, i) => (
              <CardPreview
                key={card.id}
                card={card}
                onClick={handleCardClick}
                size="small"
              />
            ))}
          </div>

          {/* Load-more sentinel */}
          <div ref={moreRef} className="feed-more__loader">
            {isGenerating && <Loading size="sm" text="生成更多灵感..." />}
          </div>
        </section>

        {/* Bottom spacer for SparkBar */}
        <div style={{ height: 60 }} />
      </main>

      {/* SparkBar - persistent bottom inspiration bar */}
      <SparkBar />
    </div>
  )
}
