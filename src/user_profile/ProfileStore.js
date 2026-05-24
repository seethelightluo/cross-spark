import { create } from 'zustand'
import { DEFAULT_INTERESTS } from '../common/utils/constants.js'
import { generateId } from '../common/utils/formatters.js'
import { useCardStore } from '../card_engine/CardStore.js'

const PRESET_PROFILES = [
  {
    id: 'preset_tech',
    title: '科技纵深者',
    description: '在技术深处寻找跨界连接的探索者',
    explorationIndex: 72,
    interests: [
      { domain: '人工智能', keywords: ['Agent', 'Claude', 'ReAct框架', '大语言模型', 'RAG'], weight: 0.95 },
      { domain: '芯片', keywords: ['GPU', 'EDA工具', 'RISC-V', '半导体', '张江'], weight: 0.85 },
      { domain: '编程', keywords: ['Python', 'React', 'Rust', '开源社区', 'DevOps'], weight: 0.8 },
      { domain: '金融', keywords: ['科技股', 'AI概念股', '半导体ETF', 'IPO'], weight: 0.65 },
      { domain: '科学', keywords: ['量子计算', '材料科学', '计算化学', 'AI for Science'], weight: 0.7 },
    ],
  },
  {
    id: 'preset_observer',
    title: '时事观察家',
    description: '用全球视角洞察文化碰撞的观察者',
    explorationIndex: 85,
    interests: [
      { domain: '时事', keywords: ['中美关系', '全球政经', '地缘政治'], weight: 0.9 },
      { domain: '游戏', keywords: ['GTA5', '开放世界', '3A大作', '游戏产业', '引擎技术'], weight: 0.85 },
      { domain: '旅行', keywords: ['美国西海岸', '自驾游', '城市探索', '景观设计'], weight: 0.75 },
      { domain: '文化', keywords: ['好莱坞', '流行文化', '社交媒体', '短视频'], weight: 0.7 },
    ],
  },
  {
    id: 'preset_creative',
    title: '跨界创意者',
    description: '在不同领域间搭建桥梁的创意者',
    explorationIndex: 90,
    interests: [
      { domain: '芯片', keywords: ['张江半导体', '芯片封装', 'PCB', '晶圆代工'], weight: 0.85 },
      { domain: '美食', keywords: ['烘焙', '精品咖啡', '分子料理', '上海美食'], weight: 0.65 },
      { domain: '设计', keywords: ['Figma', '设计思维', '极简主义', '用户体验'], weight: 0.7 },
      { domain: '心理学', keywords: ['行为经济学', '认知偏误', '决策科学', '冥想'], weight: 0.55 },
      { domain: '摄影', keywords: ['街拍', '建筑摄影', '光影', '构图'], weight: 0.6 },
    ],
  },
]

const PROFILES_STORAGE_KEY = 'agent_profiles'
const ACTIVE_PROFILE_ID_KEY = 'active_profile_id'

function loadSavedProfiles() {
  try {
    const data = localStorage.getItem(PROFILES_STORAGE_KEY)
    if (data) return JSON.parse(data)
  } catch {}
  return PRESET_PROFILES
}

function loadActiveProfile(profiles) {
  try {
    const id = localStorage.getItem(ACTIVE_PROFILE_ID_KEY)
    if (id) {
      return profiles.find(p => p.id === id) || null
    }
  } catch {}
  return null
}

export const useProfileStore = create((set, get) => {
  const initialProfiles = loadSavedProfiles()
  const initialActive = loadActiveProfile(initialProfiles)

  return {
    profiles: initialProfiles,
    activeProfile: initialActive,
    isGenerating: false,
    error: null,

    loadPresetProfiles: () => {
      set({ profiles: PRESET_PROFILES })
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(PRESET_PROFILES))
    },

    selectProfile: (id) => {
      const { profiles } = get()
      const profile = profiles.find(p => p.id === id) || null
      if (id) {
        localStorage.setItem(ACTIVE_PROFILE_ID_KEY, id)
      } else {
        localStorage.removeItem(ACTIVE_PROFILE_ID_KEY)
      }
      set({ activeProfile: profile })
      
      // Hydrate card store for the newly selected profile instantly!
      if (id) {
        useCardStore.getState().hydrateStoreForProfile(id)
      }
    },

    updateProfileInterests: (profileId, newInterests) => {
      set(state => {
        const updatedProfiles = state.profiles.map(p =>
          p.id === profileId ? { ...p, interests: newInterests } : p
        )
        const updatedActive = state.activeProfile?.id === profileId
          ? { ...state.activeProfile, interests: newInterests }
          : state.activeProfile
        
        localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updatedProfiles))
        return { profiles: updatedProfiles, activeProfile: updatedActive }
      })
    },

    addInterestToProfile: (profileId, domain, keywords = []) => {
      const { profiles } = get()
      const profile = profiles.find(p => p.id === profileId)
      if (!profile) return

      const exists = profile.interests.some(i => i.domain === domain)
      if (exists) return

      const newInterest = { domain, keywords, weight: 0.6 }
      const newInterests = [...profile.interests, newInterest]
      get().updateProfileInterests(profileId, newInterests)
    },

    removeInterestFromProfile: (profileId, domain) => {
      const { profiles } = get()
      const profile = profiles.find(p => p.id === profileId)
      if (!profile) return

      const newInterests = profile.interests.filter(i => i.domain !== domain)
      get().updateProfileInterests(profileId, newInterests)
    },

    updateProfileFromInteraction: (cardId, action) => {
      const { activeProfile, profiles } = get()
      if (!activeProfile) return

      const updatedInterests = activeProfile.interests.map(interest => {
        let weightDelta = 0
        switch (action) {
          case 'like': case 'save': case 'share': weightDelta = 0.05; break
          case 'skip': case 'dislike': weightDelta = -0.03; break
          case 'comment': weightDelta = 0.08; break
          default: weightDelta = 0
        }
        return {
          ...interest,
          weight: Math.max(0.1, Math.min(1.0, interest.weight + weightDelta)),
        }
      })

      const updatedProfile = { ...activeProfile, interests: updatedInterests }
      const updatedProfiles = profiles.map(p =>
        p.id === activeProfile.id ? updatedProfile : p
      )
      
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(updatedProfiles))
      set({ activeProfile: updatedProfile, profiles: updatedProfiles })
    },

    resetProfiles: () => {
      localStorage.removeItem(ACTIVE_PROFILE_ID_KEY)
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(PRESET_PROFILES))
      set({ profiles: PRESET_PROFILES, activeProfile: null, isGenerating: false, error: null })
    },
  }
})
