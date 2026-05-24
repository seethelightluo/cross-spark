export const API_ENDPOINTS = {
  OPENAI_CHAT: '/chat/completions',
  OPENAI_MODELS: '/models',
}

export const DEFAULT_INTERESTS = [
  '人工智能', '芯片', '游戏', '金融', '音乐', '电影',
  '美食', '旅行', '体育', '科学', '历史', '设计',
  '编程', '股票', '摄影', '文学', '哲学', '心理学',
  '建筑', '太空探索'
]

export const CARD_TYPES = {
  INSIGHT: 'insight',
  COMPARISON: 'comparison',
  TIMELINE: 'timeline',
  QUIZ: 'quiz',
}

export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
}

export const DOMAIN_COLORS = {
  '人工智能': { from: '#e96950', to: '#f09060' },
  '芯片': { from: '#38bdf8', to: '#7dd3fc' },
  '游戏': { from: '#34d399', to: '#6ee7b7' },
  '金融': { from: '#f59e0b', to: '#fbbf24' },
  '股票': { from: '#f59e0b', to: '#34d399' },
  '音乐': { from: '#f472b6', to: '#fb923c' },
  '电影': { from: '#c084fc', to: '#e879f9' },
  '美食': { from: '#fb923c', to: '#f87171' },
  '旅行': { from: '#38bdf8', to: '#34d399' },
  '体育': { from: '#4ade80', to: '#34d399' },
  '科学': { from: '#60a5fa', to: '#38bdf8' },
  '历史': { from: '#d97706', to: '#f59e0b' },
  '设计': { from: '#f472b6', to: '#c084fc' },
  '编程': { from: '#2dd4bf', to: '#38bdf8' },
  '摄影': { from: '#fb7185', to: '#f472b6' },
  '文学': { from: '#c084fc', to: '#a78bfa' },
  '哲学': { from: '#818cf8', to: '#c084fc' },
  '心理学': { from: '#f472b6', to: '#818cf8' },
  '建筑': { from: '#a8a29e', to: '#d6d3d1' },
  '太空探索': { from: '#3b82f6', to: '#818cf8' },
  '时事': { from: '#ef4444', to: '#fb923c' },
  '文化': { from: '#f59e0b', to: '#fbbf24' },
  '艺术': { from: '#f472b6', to: '#fb7185' },
  '教育': { from: '#38bdf8', to: '#4ade80' },
  '健康': { from: '#4ade80', to: '#2dd4bf' },
  '科技': { from: '#e96950', to: '#38bdf8' },
}

export const DEFAULT_DOMAIN_COLOR = { from: '#e96950', to: '#f59e0b' }
