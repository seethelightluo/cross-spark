import { create } from 'zustand'
import { generateCardsForProfile } from './CardGenerator.js'

const getActiveProfileId = () => {
  if (typeof window === 'undefined' || !window.localStorage) return null
  return localStorage.getItem('active_profile_id')
}

const getCardsStorageKey = (profileId) => profileId ? `agent_cards_cache_${profileId}` : 'agent_cards_cache_default'
const getFeedIdsKey = (profileId) => profileId ? `agent_feed_ids_${profileId}` : 'agent_feed_ids_default'
const getRecIdsKey = (profileId) => profileId ? `agent_recommended_ids_${profileId}` : 'agent_recommended_ids_default'

function loadCardsFromStorage(profileId = getActiveProfileId()) {
  if (typeof window === 'undefined' || !window.localStorage) return new Map()
  const key = getCardsStorageKey(profileId)
  try {
    const data = localStorage.getItem(key)
    if (!data) return new Map()
    const parsed = JSON.parse(data)
    return new Map(parsed)
  } catch (err) {
    console.error('Failed to load cards from localStorage:', err)
    return new Map()
  }
}

function saveCardsToStorage(cardsMap, profileId = getActiveProfileId()) {
  if (typeof window === 'undefined' || !window.localStorage) return
  const key = getCardsStorageKey(profileId)
  try {
    const temp = new Map(cardsMap)
    temp.delete('realtime-loading-card')
    const entries = Array.from(temp.entries())
    localStorage.setItem(key, JSON.stringify(entries))
  } catch (err) {
    console.error('Failed to save cards to localStorage:', err)
  }
}

function loadListFromStorage(key) {
  if (typeof window === 'undefined' || !window.localStorage) return []
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveListToStorage(key, list) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    const filtered = list.filter(id => id !== 'realtime-loading-card')
    localStorage.setItem(key, JSON.stringify(filtered))
  } catch (err) {
    console.error(`Failed to save list to localStorage (${key}):`, err)
  }
}

const saveStoreState = (cards, feedCards, recommendedCards) => {
  const profileId = getActiveProfileId()
  saveCardsToStorage(cards, profileId)
  saveListToStorage(getFeedIdsKey(profileId), feedCards)
  saveListToStorage(getRecIdsKey(profileId), recommendedCards)
}

/**
 * Zustand store for managing cross-domain knowledge cards.
 *
 * State:
 *   cards            - Map<string, object> of all cards keyed by id
 *   feedCards        - string[] of card ids in feed display order
 *   recommendedCards - string[] of card ids for the recommendation section
 *   isGenerating     - boolean flag indicating ongoing card generation
 *
 * Actions:
 *   generateFeedCards      - Generate a fresh batch of cards for a profile
 *   addCard                - Add a single card to the store
 *   getCardById            - Retrieve a card by its id
 *   refreshRecommendations - Regenerate the recommended cards subset
 *   markCardViewed         - Mark a card as viewed by id
 */
const initialProfileId = getActiveProfileId()
const useCardStore = create((set, get) => ({
  cards: loadCardsFromStorage(initialProfileId),
  feedCards: loadListFromStorage(getFeedIdsKey(initialProfileId)),
  recommendedCards: loadListFromStorage(getRecIdsKey(initialProfileId)),
  isGenerating: false,
  activeDetailCardId: null,

  hydrateStoreForProfile: (profileId) => {
    if (!profileId) return
    set({
      cards: loadCardsFromStorage(profileId),
      feedCards: loadListFromStorage(getFeedIdsKey(profileId)),
      recommendedCards: loadListFromStorage(getRecIdsKey(profileId)),
    })
  },

  /**
   * Generates a batch of cards for the given profile and loads them into
   * the feed. Existing cards are preserved; new cards are appended.
   *
   * @param {object} profile - User profile with interests array
   * @param {object} [options] - Optional overrides
   * @param {number} [options.count=6] - Number of cards to generate
   * @param {AbortSignal} [options.signal] - Cancellation signal
   */
  generateFeedCards: async (profile, options = {}) => {
    const { count = 6, signal } = options

    set({ isGenerating: true })

    try {
      const currentCards = get().cards
      const existingCards = Array.from(currentCards.values())

      const newCards = await generateCardsForProfile(
        profile,
        count,
        existingCards,
        signal
      )

      if (!newCards || newCards.length === 0) {
        return
      }

      set(state => {
        const updatedCards = new Map(state.cards)
        const newFeedIds = []

        for (const card of newCards) {
          if (!updatedCards.has(card.id)) {
            updatedCards.set(card.id, card)
            newFeedIds.push(card.id)
          }
        }

        // Auto-populate recommended cards if currently empty
        const recommended = state.recommendedCards.length === 0
          ? newFeedIds.slice(0, 3)
          : state.recommendedCards

        const nextFeedCards = [...newFeedIds, ...state.feedCards]

        saveStoreState(updatedCards, nextFeedCards, recommended)

        return {
          cards: updatedCards,
          feedCards: nextFeedCards,
          recommendedCards: recommended,
        }
      })
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('generateFeedCards failed:', err)
      }
    } finally {
      set({ isGenerating: false })
    }
  },

  /**
   * Adds a single card to the store and prepends it to the feed.
   *
   * @param {object} card - A fully formed card object (must have an id)
   */
  addCard: (card) => {
    if (!card || !card.id) return

    set(state => {
      const updatedCards = new Map(state.cards)
      updatedCards.set(card.id, card)

      const feedIds = state.feedCards.includes(card.id)
        ? state.feedCards
        : [card.id, ...state.feedCards]

      saveStoreState(updatedCards, feedIds, state.recommendedCards)

      return {
        cards: updatedCards,
        feedCards: feedIds,
      }
    })
  },

  /**
   * Retrieves a card by its id from the store.
   *
   * @param {string} id - The card's unique id
   * @returns {object|undefined} The card object, or undefined if not found
   */
  getCardById: (id) => {
    return get().cards.get(id)
  },

  /**
   * Refreshes the recommended cards list based on the user profile.
   * Selects cards from the existing store that best match the profile's
   * interests, prioritizing unviewed cards with high novelty scores.
   *
   * @param {object} profile - User profile with interests array
   */
  refreshRecommendations: (profile) => {
    const { cards, feedCards } = get()
    if (!profile?.interests || cards.size === 0) {
      set({ recommendedCards: [] })
      return
    }

    const interestDomains = new Set(
      profile.interests.map(i => i.domain)
    )

    const allCards = Array.from(cards.values())

    // Score each card for recommendation relevance
    const scored = allCards
      .filter(card => !feedCards.includes(card.id) || !card.isViewed)
      .map(card => {
        let score = card.noveltyScore || 5

        // Boost if card's source domains overlap with profile interests
        const domainOverlap = (card.sourceDomains || []).filter(d =>
          interestDomains.has(d)
        ).length
        score += domainOverlap * 3

        // Boost unviewed cards
        if (!card.isViewed) score += 2

        return { id: card.id, score }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 10)
      .map(item => item.id)

    set({ recommendedCards: scored })
    saveListToStorage(getRecIdsKey(profile?.id), scored)
  },

  /**
   * Marks a card as viewed by its id.
   *
   * @param {string} id - The card's unique id
   */
  markCardViewed: (id) => {
    set(state => {
      const card = state.cards.get(id)
      if (!card) return state

      const updatedCards = new Map(state.cards)
      updatedCards.set(id, { ...card, isViewed: true })

      saveCardsToStorage(updatedCards)

      return { cards: updatedCards }
    })
  },

  /**
   * Dynamically updates the fullContent of a card inside the store.
   */
  updateCardContent: (id, fullContent) => {
    set(state => {
      const card = state.cards.get(id)
      if (!card) return state

      const updatedCards = new Map(state.cards)
      updatedCards.set(id, { ...card, fullContent })

      saveCardsToStorage(updatedCards)

      return { cards: updatedCards }
    })
  },

  /**
   * Fetches full detail content asynchronously in the background.
   * Supports local pre-generated mapping in mock mode and actual API calls.
   */
  fetchFullContent: async (id) => {
    const card = get().cards.get(id)
    if (!card) return

    // If it already has complete content, resolve immediately
    if (card.fullContent && card.fullContent.length > 200 && !card.fullContent.includes('正在生成')) {
      return
    }

    const isMock = import.meta.env.VITE_USE_MOCK === 'true'

    if (isMock) {
      // Simulate network loading delay
      await new Promise(r => setTimeout(r, 1200))

      // Look up preset cards
      const { PRESET_SPARK_CARDS } = await import('../../spark_cards_output.js')
      const preset = PRESET_SPARK_CARDS.find(c => c.id === id || c.title === card.title)

      let finalContent = ''
      if (preset?.fullContent) {
        finalContent = preset.fullContent
      } else {
        finalContent = `## ${card.title}\n\n> "这是由 AI 智能体动态实时生成的跨界深度探索报告。"\n\n### 行业交叉背景\n\n卡片融合了 **${card.sourceDomains?.[0] || '未知'}** 与 **${card.sourceDomains?.[1] || '未知'}** 的核心知识。在此交叉点上，以往孤立的系统在逻辑上达成了高度的一致，并催生出全新的技术及商业生态。\n\n### 核心视觉与逻辑剖析\n\n1. **极轻量设计理念**：将原本需要繁琐操作的获取环节收缩成单次信息流交互，实现“用完即走”。\n2. **跨界融合演化**：结合用户本身的偏好特征与即时输入，迭代计算并输出全新的高价值组合推荐。\n3. **多层次认知结构**：不仅关注局部的微观实践，还通过可视化的知识图谱分解，提供最深刻的自上而下的流程和依赖逻辑。\n\n### 总结与展望\n\n跨领域的交融并不是巧合，而是工业与文化演进的必然。在未来的迭代中，这种高能效、低门槛的知识发现模式将继续释放其巨大价值，开启全新的体验纪元。`
      }

      get().updateCardContent(id, finalContent)
    } else {
      // Real API Completions call!
      try {
        const { chatCompletion } = await import('../ai_service/aiClient.js')
        const messages = [
          { role: 'system', content: '你是一个知识卡片内容扩展专家。请根据卡片的标题和摘要，生成一篇结构完整、极具可读性的500-800字详情页Markdown报告。必须包含##二级标题、段落和>引用。不要输出任何与内容无关的引导句，直接输出报告正文即可。' },
          { role: 'user', content: `标题：${card.title}\n摘要：${card.summary}\n融合领域：${(card.sourceDomains || []).join(' × ')}` }
        ]
        const rawContent = await chatCompletion(messages, { maxTokens: 4000 })
        get().updateCardContent(id, rawContent)
      } catch (err) {
        console.error('Failed to fetch full card content from API:', err)
        const fallbackContent = `## ${card.title}\n\n### 交叉融合探索\n\n本卡片融合了 **${(card.sourceDomains || []).join(' & ')}** 的前沿探索。由于网络原因，未能从 AI 服务器加载完整文章，以下是核心精要：\n\n> "${card.crossDomainInsight || card.summary}"\n\n#### 核心观点\n* 极简性与价值感的完美融合，缩短认知负荷。\n* 在极轻交互中，实现知识的闭环触达。\n\n（完）`
        get().updateCardContent(id, fallbackContent)
      }
    }
  },

  /**
   * Generates a brand-new card dynamically in the background by combining
   * the user's current card domain and their other interest domains.
   */
  generateRealtimeCard: async (profile, currentCard) => {
    if (!profile || !currentCard) return

    // Pick domainA from the current card
    const domainA = currentCard.sourceDomains?.[0] || '人工智能'
    const interestA = profile.interests?.find(i => i.domain === domainA)
    const keywordsA = interestA ? interestA.keywords : []

    // Pick domainB from profile interests not already in the current card
    const currentDomains = currentCard.sourceDomains || []
    const otherInterests = (profile.interests || []).filter(i => !currentDomains.includes(i.domain))

    let domainB = '芯片'
    let keywordsB = []
    if (otherInterests.length > 0) {
      const chosen = otherInterests[Math.floor(Math.random() * otherInterests.length)]
      domainB = chosen.domain
      keywordsB = chosen.keywords || []
    } else {
      const defaultDomains = ['芯片', '美食', '设计', '心理学', '摄影'].filter(d => !currentDomains.includes(d))
      domainB = defaultDomains[Math.floor(Math.random() * defaultDomains.length)] || '芯片'
    }

    try {
      const { generateSingleCard } = await import('./CardGenerator.js')
      let newCard = await generateSingleCard(profile, { domainA, domainB, keywordsA, keywordsB })

      if (!newCard) {
        // Fallback to high quality mock card
        const { getMockCards } = await import('../ai_service/mockData.js')
        const mocks = getMockCards()
        const rawMock = mocks.find(m => m.id !== currentCard.id) || mocks[0]
        const { enrichCard } = await import('./CardGenerator.js')
        newCard = enrichCard(rawMock, domainA, domainB)
      }

      // BACKGROUND PRELOAD: Generate fullContent detailed report before resolving the card spinner below!
      const isMock = import.meta.env.VITE_USE_MOCK === 'true'
      if (isMock) {
        // Simulate background loading delay
        await new Promise(r => setTimeout(r, 1200))
        const { PRESET_SPARK_CARDS } = await import('../../spark_cards_output.js')
        const preset = PRESET_SPARK_CARDS.find(c => c.id === newCard.id || c.title === newCard.title)
        newCard.fullContent = preset?.fullContent || `## ${newCard.title}\n\n> "这是由 AI 智能体动态实时生成的跨界深度探索报告。"\n\n### 行业交叉背景\n\n卡片融合了 **${newCard.sourceDomains?.[0] || '未知'}** 与 **${newCard.sourceDomains?.[1] || '未知'}** 的核心知识。`
      } else {
        try {
          const { chatCompletion } = await import('../ai_service/aiClient.js')
          const messages = [
            { role: 'system', content: '你是一个知识卡片内容扩展专家。请根据卡片的标题 and 摘要，生成一篇结构完整、极具可读性的500-800字详情页Markdown报告。必须包含##二级标题、段落和>引用。不要输出任何与内容无关的引导句，直接输出报告正文即可。' },
            { role: 'user', content: `标题：${newCard.title}\n摘要：${newCard.summary}\n融合领域：${(newCard.sourceDomains || []).join(' × ')}` }
          ]
          const rawContent = await chatCompletion(messages, { maxTokens: 4000 })
          newCard.fullContent = rawContent
        } catch (err) {
          console.error('Failed to pre-generate full card content from API:', err)
          newCard.fullContent = `## ${newCard.title}\n\n### 交叉融合探索\n\n本卡片融合了 **${(newCard.sourceDomains || []).join(' & ')}** 的前沿探索。由于网络原因，未能从 AI 服务器加载完整文章，以下是核心精要：\n\n> "${newCard.crossDomainInsight || newCard.summary}"\n\n#### 核心观点\n* 极简性与价值感的完美融合，缩短认知负荷。\n* 在极轻交互中，实现知识的闭环触达。\n\n（完）`
        }
      }

      set(state => {
        const updatedCards = new Map(state.cards)
        updatedCards.set(newCard.id, newCard)

        // Only update recommendations if the user is still on the same card detail page!
        if (state.activeDetailCardId !== currentCard.id) {
          saveCardsToStorage(updatedCards)
          return { cards: updatedCards }
        }

        // Replace 'realtime-loading-card' placeholder with the new card's real ID
        const nextRecs = state.recommendedCards.map(id => id === 'realtime-loading-card' ? newCard.id : id)

        saveStoreState(updatedCards, state.feedCards, nextRecs)

        return {
          cards: updatedCards,
          recommendedCards: nextRecs,
        }
      })
    } catch (err) {
      console.error('Failed to generate realtime card:', err)
      // Recover safely by replacing placeholder with a random cached card
      set(state => {
        const otherRecs = state.recommendedCards.filter(id => id !== 'realtime-loading-card')
        const fallbackCard = Array.from(state.cards.values()).find(c => c.id !== currentCard.id && !otherRecs.includes(c.id))
        if (fallbackCard) {
          const nextRecs = state.recommendedCards.map(id => id === 'realtime-loading-card' ? fallbackCard.id : id)
          saveStoreState(state.cards, state.feedCards, nextRecs)
          return { recommendedCards: nextRecs }
        }
        return state
      })
    }
  },

  /**
   * Evolve the 3 active recommended cards on mount:
   * Keep 2 existing cards, and replace the 3rd slot with a realtime dynamic card
   * that loads in the background with a circular loading spinner.
   */
  evolveRecommendations: (profile, clickedId) => {
    const { recommendedCards, cards } = get()
    if (recommendedCards.length === 0) return

    const currentCard = cards.get(clickedId)
    if (!currentCard) return

    // Pick 2 cards from existing recommendations to keep (filtering out the active card)
    const otherRecs = recommendedCards.filter(id => id !== clickedId && id !== 'realtime-loading-card')
    let nextRecs = otherRecs.slice(0, 2)

    // If we have fewer than 2 cards, fill from existing unviewed/viewed cards in store
    if (nextRecs.length < 2) {
      const allCards = Array.from(cards.values())
      const candidates = allCards.filter(c => c.id !== clickedId && !nextRecs.includes(c.id) && c.id !== 'realtime-loading-card')
      const unviewed = candidates.filter(c => !c.isViewed || !c.fullContent)
      const viewed = candidates.filter(c => c.isViewed && c.fullContent)

      while (nextRecs.length < 2 && candidates.length > 0) {
        let replacement = null
        if (Math.random() < 0.5 && unviewed.length > 0) {
          replacement = unviewed.pop()
        } else if (viewed.length > 0) {
          replacement = viewed.pop()
        } else {
          replacement = candidates.pop()
        }
        if (replacement) {
          nextRecs.push(replacement.id)
        }
      }
    }

    // Set the 3rd slot as the realtime loading card
    nextRecs.push('realtime-loading-card')

    // Pre-mount the loading placeholder in the cards map
    set(state => {
      const updatedCards = new Map(state.cards)
      updatedCards.set('realtime-loading-card', {
        id: 'realtime-loading-card',
        isLoading: true,
        title: '正在探索新脑洞...',
        summary: 'AI 正在融合您当前的阅读内容与兴趣画像，实时跨域生成中...',
        sourceDomains: ['AI', '探索'],
      })
      saveListToStorage(getRecIdsKey(profile?.id), nextRecs)
      return {
        cards: updatedCards,
        recommendedCards: nextRecs,
        activeDetailCardId: clickedId,
      }
    })

    // Fire the async background API generation call!
    get().generateRealtimeCard(profile, currentCard)
  },
}))

export { useCardStore }
