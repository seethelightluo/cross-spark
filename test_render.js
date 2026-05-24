import React from 'react'
import { useProfileStore } from './src/user_profile/ProfileStore.js'
import { useCardStore } from './src/card_engine/CardStore.js'
import { getMockCards } from './src/ai_service/mockData.js'
import { combineDomains } from './src/card_engine/CardCombiner.js'
import { generateCardsForProfile } from './src/card_engine/CardGenerator.js'

async function debugFlow() {
  console.log("=== 开始 DEBUG 流程 ===")
  
  // 1. 测试 mockData 中的 getMockCards
  try {
    const mockCards = getMockCards()
    console.log("1. getMockCards() 返回数量:", mockCards ? mockCards.length : "null/undefined")
    if (mockCards && mockCards.length > 0) {
      console.log("第一张卡片 sample:", mockCards[0].title)
    }
  } catch (err) {
    console.error("1. getMockCards() 发生异常:", err)
  }

  // 2. 测试 combineDomains
  try {
    const profileStore = useProfileStore.getState()
    const techProfile = profileStore.profiles[0]
    console.log("2. 选定画像:", techProfile.title, "其 interests 数量:", techProfile.interests.length)
    
    const pairs = combineDomains(techProfile.interests, [], { maxPairs: 12 })
    console.log("combineDomains 生成的对数:", pairs.length)
    if (pairs.length > 0) {
      console.log("第一对组合 sample:", pairs[0].domainA, "×", pairs[0].domainB)
    }
  } catch (err) {
    console.error("2. combineDomains 发生异常:", err)
  }

  // 3. 直接调用 generateCardsForProfile
  try {
    const profileStore = useProfileStore.getState()
    const techProfile = profileStore.profiles[0]
    console.log("3. 调用 generateCardsForProfile...")
    const cards = await generateCardsForProfile(techProfile, 6)
    console.log("generateCardsForProfile 生成卡片数:", cards ? cards.length : "null/undefined")
  } catch (err) {
    console.error("3. generateCardsForProfile 发生异常:", err)
  }

  // 4. 测试 CardStore
  try {
    const profileStore = useProfileStore.getState()
    const techProfile = profileStore.profiles[0]
    console.log("4. 调用 CardStore.generateFeedCards...")
    const cardStore = useCardStore.getState()
    await cardStore.generateFeedCards(techProfile)
    console.log("CardStore.feedCards 数量:", cardStore.feedCards.length)
    console.log("CardStore.recommendedCards 数量:", cardStore.recommendedCards.length)
  } catch (err) {
    console.error("4. CardStore.generateFeedCards 发生异常:", err)
  }
}

debugFlow()
