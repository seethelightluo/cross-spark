import { create } from 'zustand'
import {
  getShuffledPresets,
  generateCrossDomainSpark,
  pregenerateSparks,
  sparkToCard as convertSparkToCard,
} from './SparkGenerator.js'
import { useCardStore } from '../card_engine/CardStore.js'

const QUEUE_LOW_WATER_MARK = 2
const QUEUE_TARGET_SIZE = 3

export const useSparkStore = create((set, get) => ({
  currentSpark: null,
  sparkHistory: [],
  isGenerating: false,
  sparkQueue: [],
  _presetPool: [],
  _rotationTimer: null,

  /**
   * Initializes the spark system from the preset pool.
   * Sets the first spark as current and pre-fills the queue.
   */
  initSparks: () => {
    const pool = getShuffledPresets()
    const firstSpark = pool[0] || null
    const queueFromPool = pool.slice(1, QUEUE_TARGET_SIZE + 1)
    const remainingPool = pool.slice(QUEUE_TARGET_SIZE + 1)

    set({
      currentSpark: firstSpark ? { ...firstSpark, viewedAt: Date.now() } : null,
      sparkQueue: queueFromPool,
      sparkHistory: [],
      isGenerating: false,
      _presetPool: remainingPool,
    })
  },

  /**
   * Generates a cross-domain spark based on the current card being viewed.
   * Adds it to the queue and triggers queue refill if needed.
   *
   * @param {object} currentCard - The card currently displayed to the user
   */
  generateSpark: async (currentCard) => {
    const state = get()
    if (state.isGenerating) return

    const profile = state._getActiveProfile?.() || null
    const currentDomains = currentCard?.sourceDomains || []

    set({ isGenerating: true })

    try {
      const spark = await generateCrossDomainSpark(currentDomains, profile)
      const queue = [...state.sparkQueue, spark]

      set({
        sparkQueue: queue.slice(-QUEUE_TARGET_SIZE * 2), // Cap queue size
        isGenerating: false,
      })

      // Refill queue if below low water mark
      if (queue.length < QUEUE_LOW_WATER_MARK) {
        get()._refillQueue(currentDomains, profile)
      }
    } catch (err) {
      console.error('Failed to generate spark:', err.message)
      set({ isGenerating: false })
    }
  },

  /**
   * Advances to the next spark in the queue.
   * Moves the current spark to history and picks from queue.
   * Triggers async generation if queue runs low.
   */
  nextSpark: () => {
    const state = get()
    const { currentSpark, sparkQueue, sparkHistory } = state

    if (sparkQueue.length === 0 && !currentSpark) {
      const pool = getShuffledPresets()
      const firstSpark = pool[0] || null
      set({
        currentSpark: firstSpark ? { ...firstSpark, viewedAt: Date.now() } : null,
        sparkQueue: pool.slice(1, QUEUE_TARGET_SIZE + 1),
        _presetPool: pool.slice(QUEUE_TARGET_SIZE + 1),
      })
      return
    }

    // Move current to history
    const updatedHistory = currentSpark
      ? [...sparkHistory, currentSpark].slice(-50) // Keep last 50
      : sparkHistory

    // Pick next from queue
    const nextFromQueue = sparkQueue[0] || null
    const remainingQueue = sparkQueue.slice(1)

    // If no next available, try preset pool
    let finalNext = nextFromQueue
    let pool = state._presetPool
    if (!finalNext && pool.length > 0) {
      finalNext = pool[0]
      pool = pool.slice(1)
    }

    if (!finalNext) {
      pool = getShuffledPresets().filter(s => s.content !== currentSpark?.content)
      finalNext = pool[0] || currentSpark
      pool = pool.slice(1)
    }

    set({
      currentSpark: finalNext ? { ...finalNext, viewedAt: Date.now() } : null,
      sparkQueue: remainingQueue,
      sparkHistory: updatedHistory,
      _presetPool: pool,
    })

    // Trigger refill in background if queue is low
    if (remainingQueue.length < QUEUE_LOW_WATER_MARK) {
      const profile = state._getActiveProfile?.() || null
      get()._refillQueue([], profile)
    }
  },

  /**
   * Converts a spark to a full card and returns the card object.
   * Used when the user taps the SparkBar to navigate to a detail page.
   *
   * @param {string} sparkId - ID of the spark to convert
   * @returns {Promise<object|null>} The generated card, or null on failure
   */
  sparkToCard: async (sparkId) => {
    const state = get()
    const spark = state.currentSpark?.id === sparkId
      ? state.currentSpark
      : state.sparkQueue.find(s => s.id === sparkId)
        || state.sparkHistory.find(s => s.id === sparkId)

    if (!spark) return null

    const profile = state._getActiveProfile?.() || null
    const card = await convertSparkToCard(spark, profile)

    if (card) {
      useCardStore.getState().addCard(card)
    }

    // Add spark to history after conversion
    if (state.currentSpark?.id === sparkId) {
      get().addToHistory(state.currentSpark)
      // Auto-advance to next spark
      get().nextSpark()
    }

    return card
  },

  /**
   * Records a spark into the history for deduplication.
   *
   * @param {object} spark - The spark to record
   */
  addToHistory: (spark) => {
    if (!spark) return
    set(state => ({
      sparkHistory: [...state.sparkHistory, spark].slice(-50),
    }))
  },

  // ---- Internal helpers ----

  /**
   * Refills the spark queue by pre-generating sparks.
   * Runs in background without blocking UI.
   */
  _refillQueue: (currentDomains, profile) => {
    const state = get()
    const needed = QUEUE_TARGET_SIZE - state.sparkQueue.length
    if (needed <= 0) return

    // Run async without awaiting
    pregenerateSparks(currentDomains, profile, needed).then(newSparks => {
      set(state => {
        const fallbackSparks = newSparks.length > 0
          ? newSparks
          : getShuffledPresets().slice(0, needed)
        const combined = [...state.sparkQueue, ...fallbackSparks]
        return {
          sparkQueue: combined.slice(-QUEUE_TARGET_SIZE * 2),
        }
      })
    }).catch(err => {
      console.warn('Queue refill failed:', err.message)
      set(state => {
        const combined = [
          ...state.sparkQueue,
          ...getShuffledPresets().slice(0, needed),
        ]
        return {
          sparkQueue: combined.slice(-QUEUE_TARGET_SIZE * 2),
        }
      })
    })
  },

  /**
   * Placeholder for getting the active profile.
   * Should be overridden by the app to connect to ProfileStore.
   */
  _getActiveProfile: null,

  /**
   * Sets the profile getter function so the store can access
   * the active user profile without direct coupling.
   *
   * @param {function} getter - Function that returns the active profile
   */
  setProfileGetter: (getter) => {
    set({ _getActiveProfile: getter })
  },

  /**
   * Starts the auto-rotation timer. Clears any existing timer first.
   *
   * @param {number} intervalMs - Rotation interval in ms (default 15000)
   */
  startRotation: (intervalMs = 15000) => {
    get().stopRotation()
    const timer = setInterval(() => {
      get().nextSpark()
    }, intervalMs)
    set({ _rotationTimer: timer })
  },

  /**
   * Stops the auto-rotation timer.
   */
  stopRotation: () => {
    const timer = get()._rotationTimer
    if (timer) {
      clearInterval(timer)
      set({ _rotationTimer: null })
    }
  },

  /**
   * Resets the entire spark state. Used on logout or profile reset.
   */
  reset: () => {
    get().stopRotation()
    set({
      currentSpark: null,
      sparkHistory: [],
      isGenerating: false,
      sparkQueue: [],
      _presetPool: [],
      _rotationTimer: null,
    })
  },
}))
