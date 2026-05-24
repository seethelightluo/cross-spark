import { create } from 'zustand'
import { generateRecommendations } from './RecommendEngine.js'
import { generateId } from '../common/utils/formatters.js'

/**
 * Get the CardStore instance lazily to avoid circular deps.
 * CardStore is the single source of truth for all card entities.
 * Recommendation cards generated here are registered in CardStore.
 */
async function registerCardsInCardStore(cards) {
  try {
    const { useCardStore } = await import('../card_engine/CardStore.js')
    const cardStore = useCardStore.getState()
    for (const card of cards) {
      cardStore.addCard(card)
    }
  } catch {}
}

export const useCommentStore = create((set, get) => ({
  // Map<cardId, Comment[]> - comments grouped by card
  comments: new Map(),

  // Map<cardId, RecommendCard[]> - recommendations grouped by card
  recommendations: new Map(),

  // Whether AI is currently generating recommendations
  isRecommending: false,

  // Set of comment content hashes already processed, to prevent duplicate triggers
  processedComments: new Set(),

  // IDs of all recommendation cards ever generated, for dedup
  recommendHistory: [],

  /**
   * Add a comment for a card and return the comment object.
   * Does NOT trigger recommendation generation -- call generateRecommendation separately.
   */
  addComment: (cardId, content) => {
    const comment = {
      id: generateId(),
      cardId,
      content,
      createdAt: Date.now(),
      hasRecommendation: false,
    }

    set((state) => {
      const next = new Map(state.comments)
      const list = next.get(cardId) || []
      next.set(cardId, [comment, ...list])
      return { comments: next }
    })

    return comment
  },

  /**
   * Get all comments for a given card, in reverse chronological order.
   */
  getCommentsForCard: (cardId) => {
    const { comments } = get()
    return comments.get(cardId) || []
  },

  /**
   * Get all recommendations for a given card.
   */
  getRecommendationsForCard: (cardId) => {
    const { recommendations } = get()
    return recommendations.get(cardId) || []
  },

  /**
   * Trigger AI recommendation generation for a comment on a card.
   * Uses the current active user profile for personalization.
   * Deduplicates against already-processed comments and existing cards.
   */
  generateRecommendation: async (cardId, comment, card, profile) => {
    const state = get()

    // Dedup: skip if we already processed this exact comment content for this card
    const commentKey = `${cardId}:${comment.content}`
    if (state.processedComments.has(commentKey)) {
      return state.getRecommendationsForCard(cardId)
    }

    set({ isRecommending: true })

    try {
      const recs = await generateRecommendations(comment, card, profile, state.recommendHistory)

      if (!recs || recs.length === 0) {
        set({ isRecommending: false })
        return []
      }

      const newIds = recs.map((r) => r.id)

      // Register recommendation cards in CardStore (single source of truth)
      registerCardsInCardStore(recs)

      set((state) => {
        // Update recommendations map
        const nextRecs = new Map(state.recommendations)
        const existing = nextRecs.get(cardId) || []
        nextRecs.set(cardId, [...recs, ...existing])

        // Update processed comments set
        const nextProcessed = new Set(state.processedComments)
        nextProcessed.add(commentKey)

        // Update recommendation history for dedup
        const nextHistory = [...state.recommendHistory, ...newIds]

        // Mark the comment as having generated a recommendation
        const nextComments = new Map(state.comments)
        const commentsList = nextComments.get(cardId) || []
        const updatedComments = commentsList.map((c) =>
          c.id === comment.id ? { ...c, hasRecommendation: true } : c
        )
        nextComments.set(cardId, updatedComments)

        return {
          recommendations: nextRecs,
          processedComments: nextProcessed,
          recommendHistory: nextHistory,
          comments: nextComments,
          isRecommending: false,
        }
      })

      return recs
    } catch (err) {
      console.error('Recommendation generation failed:', err)
      set({ isRecommending: false })
      return []
    }
  },

  /**
   * Remove a specific recommendation by cardId and recommendation id.
   */
  removeRecommendation: (cardId, recId) => {
    set((state) => {
      const next = new Map(state.recommendations)
      const list = next.get(cardId) || []
      next.set(
        cardId,
        list.filter((r) => r.id !== recId)
      )
      return { recommendations: next }
    })
  },

  /**
   * Clear all recommendations for a given card.
   */
  clearRecommendations: (cardId) => {
    set((state) => {
      const next = new Map(state.recommendations)
      next.delete(cardId)
      return { recommendations: next }
    })
  },

  /**
   * Reset the entire store to initial state.
   */
  reset: () => {
    set({
      comments: new Map(),
      recommendations: new Map(),
      isRecommending: false,
      processedComments: new Set(),
      recommendHistory: [],
    })
  },
}))
