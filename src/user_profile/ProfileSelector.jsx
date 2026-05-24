import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useProfileStore } from './ProfileStore.js'
import { Tag } from '../common/components/Tag.jsx'
import { DEFAULT_INTERESTS } from '../common/utils/constants.js'
import { getMemory } from '../enhancements/agent_memory/AgentMemory.js'
import { ExplorationMap } from '../enhancements/agent_memory/ExplorationMap.jsx'
import { useCardStore } from '../card_engine/CardStore.js'
import './profile.css'

export default function ProfilePage() {
  const navigate = useNavigate()
  const { profiles, activeProfile, selectProfile, addInterestToProfile, removeInterestFromProfile } = useProfileStore()
  const [selectedId, setSelectedId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [customDomain, setCustomDomain] = useState('')

  const handleExitProfile = () => {
    selectProfile(null)
  }

  const handleBackToFeed = () => {
    navigate('/feed')
  }

  if (activeProfile) {
    const memory = getMemory()
    const path = memory.explorationPath || []
    
    // Group unique seen cards from path for quick revisit
    const uniqueSeen = []
    const seenIds = new Set()
    for (const entry of path) {
      if (entry.cardId && !seenIds.has(entry.cardId)) {
        seenIds.add(entry.cardId)
        uniqueSeen.push(entry)
      }
    }

    return (
      <div className="profile-page" style={{ justifyContent: 'flex-start', padding: 'var(--spacing-lg) var(--spacing-md)', overflowY: 'auto' }}>
        <div className="profile-select" style={{ maxWidth: 800 }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--spacing-lg)', textAlign: 'left', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h2 className="profile-select__title gradient-text" style={{ margin: 0, fontSize: '1.8rem' }}>探索者档案与记忆</h2>
              <p className="profile-select__subtitle" style={{ margin: '4px 0 0 0' }}>分析你的探索轨迹，为你量身呈现跨界星图</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button 
                onClick={handleBackToFeed}
                style={{
                  padding: '10px 18px',
                  background: 'var(--gradient-primary)',
                  color: '#fff',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                返回主页
              </button>
              <button 
                onClick={handleExitProfile}
                style={{
                  padding: '10px 18px',
                  background: 'var(--glass-bg)',
                  border: '1px solid var(--glass-border)',
                  color: 'var(--color-text-secondary)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  cursor: 'pointer'
                }}
              >
                切换画像
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 'var(--spacing-md)', textAlign: 'left' }}>
            {/* 1. Active Profile Card & Evolution */}
            <div style={{
              background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)',
              backdropFilter: 'blur(12px)'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 12, color: 'var(--color-primary)' }}>
                当前探索身：{activeProfile.title}
              </h3>
              <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', marginBottom: 20 }}>
                {activeProfile.description}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  核心兴趣演化权重
                </div>
                {activeProfile.interests.map((interest, idx) => {
                  const themes = ['var(--color-primary)', 'var(--color-secondary)', 'var(--color-accent)']
                  const memoryWeightEntry = memory.interestEvolution?.find(e => e.domain === interest.domain)
                  // Use real-time evolving weight from memory, or fallback to default weight
                  const weightVal = memoryWeightEntry ? memoryWeightEntry.currentWeight : interest.weight
                  const percent = Math.round(weightVal * 100)
                  
                  return (
                    <div key={interest.domain} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                        <span style={{ fontWeight: 500 }}>{interest.domain}</span>
                        <span style={{ color: themes[idx % 3], fontWeight: 600 }}>{percent}%</span>
                      </div>
                      <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{
                          height: '100%',
                          width: `${percent}%`,
                          background: themes[idx % 3],
                          borderRadius: 3,
                          transition: 'width 0.8s ease-out'
                        }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* 2. Exploration Timeline Map */}
            <div style={{
              background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)',
              backdropFilter: 'blur(12px)'
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16, color: 'var(--color-secondary)' }}>
                🗺️ 知识星图与探索轨迹
              </h3>
              <ExplorationMap />
            </div>

            {/* 3. Revisit Explorations Logs */}
            <div style={{
              background: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)',
              backdropFilter: 'blur(12px)', marginBottom: 40
            }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 16, color: 'var(--color-accent)' }}>
                📖 我看过的脑洞与知识图谱
              </h3>
              {uniqueSeen.length === 0 ? (
                <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                  还没有查看过卡片详情，快去主页探索吧！
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {uniqueSeen.map((entry, idx) => {
                    return (
                      <div 
                        key={idx}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '12px 16px', borderRadius: 'var(--radius-md)',
                          background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)',
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 500, fontSize: '0.85rem', marginBottom: 4 }}>{entry.title}</div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {entry.domains.map(d => (
                              <span key={d} style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>#{d}</span>
                            ))}
                          </div>
                        </div>
                        
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            onClick={() => navigate(`/card/${entry.cardId}`)}
                            style={{
                              padding: '6px 12px', background: 'rgba(255,255,255,0.04)',
                              border: '1px solid rgba(255,255,255,0.1)', color: 'var(--color-text)',
                              borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', cursor: 'pointer'
                            }}
                          >
                            阅读见解
                          </button>
                          {entry.action === 'deep_dived' && (
                            <button
                              onClick={() => navigate(`/graph?topic=${encodeURIComponent(entry.title)}`)}
                              style={{
                                padding: '6px 12px', background: 'rgba(59, 130, 246, 0.1)',
                                border: '1px solid rgba(59, 130, 246, 0.3)', color: '#60a5fa',
                                borderRadius: 'var(--radius-sm)', fontSize: '0.75rem', cursor: 'pointer'
                              }}
                            >
                              查看图谱
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const handleSelect = (profile) => {
    if (editingId === profile.id) return
    setSelectedId(profile.id)
    setTimeout(() => {
      selectProfile(profile.id)
      navigate('/feed')
    }, 400)
  }

  const handleEdit = (e, profileId) => {
    e.stopPropagation()
    setEditingId(editingId === profileId ? null : profileId)
    setCustomDomain('')
  }

  const handleAddDomain = (profileId) => {
    const domain = customDomain.trim()
    if (!domain) return
    addInterestToProfile(profileId, domain, [])
    setCustomDomain('')
  }

  const handleRemoveDomain = (e, profileId, domain) => {
    e.stopPropagation()
    removeInterestFromProfile(profileId, domain)
  }

  // Suggest domains not already in the profile
  const getSuggestions = (profileId) => {
    const profile = profiles.find(p => p.id === profileId)
    if (!profile) return []
    const existing = new Set(profile.interests.map(i => i.domain))
    return DEFAULT_INTERESTS.filter(d => !existing.has(d))
  }

  return (
    <div className="profile-page">
      <div className="profile-select">
        <h2 className="profile-select__title gradient-text">选择你的探索画像</h2>
        <p className="profile-select__subtitle">
          选择一份画像开始探索，点击编辑可调整兴趣标签
        </p>

        <div className="profile-select__cards">
          {profiles.map((profile, idx) => {
            const isSelected = selectedId === profile.id
            const isEditing = editingId === profile.id
            const themes = ['primary', 'secondary', 'accent']

            return (
              <div
                key={profile.id}
                className={`profile-card ${isSelected ? 'profile-card--selected' : ''} ${isEditing ? 'profile-card--editing' : ''}`}
                onClick={() => handleSelect(profile)}
              >
                <div className="profile-card__index">0{idx + 1}</div>

                {/* Header */}
                <h3 className="profile-card__title">{profile.title}</h3>
                <p className="profile-card__desc">{profile.description}</p>

                {/* Interest tags */}
                <div className="profile-card__tags">
                  {profile.interests.map(interest => (
                    <span key={interest.domain} className="profile-card__domain-tag" onClick={(e) => e.stopPropagation()}>
                      <Tag theme={themes[idx % 3]} small>
                        {interest.domain}
                      </Tag>
                      {isEditing && (
                        <button
                          className="profile-card__domain-remove"
                          onClick={(e) => handleRemoveDomain(e, profile.id, interest.domain)}
                          title="移除"
                        >
                          x
                        </button>
                      )}
                    </span>
                  ))}
                </div>

                {/* Keyword cloud */}
                {!isEditing && (
                  <div className="profile-card__interest-cloud">
                    {profile.interests.flatMap(i => i.keywords.slice(0, 2)).slice(0, 10).map((kw, ki) => (
                      <span key={ki} className="profile-card__keyword">{kw}</span>
                    ))}
                  </div>
                )}

                {/* Edit panel */}
                {isEditing && (
                  <div className="profile-card__edit" onClick={(e) => e.stopPropagation()}>
                    <div className="profile-card__edit-label">添加兴趣领域</div>
                    <div className="profile-card__edit-row">
                      <input
                        className="profile-card__edit-input"
                        value={customDomain}
                        onChange={(e) => setCustomDomain(e.target.value)}
                        placeholder="输入领域名称"
                        onKeyDown={(e) => { if (e.key === 'Enter') handleAddDomain(profile.id) }}
                      />
                      <button
                        className="profile-card__edit-add"
                        onClick={() => handleAddDomain(profile.id)}
                        disabled={!customDomain.trim()}
                      >
                        +
                      </button>
                    </div>
                    <div className="profile-card__edit-suggestions">
                      {getSuggestions(profile.id).slice(0, 8).map(d => (
                        <button
                          key={d}
                          className="profile-card__suggest-btn"
                          onClick={() => addInterestToProfile(profile.id, d, [])}
                        >
                          + {d}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Exploration index */}
                <div className="profile-card__index-bar">
                  <span className="profile-card__index-label">探索指数</span>
                  <div className="profile-card__progress">
                    <div
                      className="profile-card__progress-fill"
                      style={{ width: `${profile.explorationIndex}%` }}
                    />
                  </div>
                  <span className="profile-card__index-value">{profile.explorationIndex}</span>
                </div>

                {/* Actions */}
                <div className="profile-card__actions">
                  <button
                    className="profile-card__edit-btn"
                    onClick={(e) => handleEdit(e, profile.id)}
                  >
                    {isEditing ? '完成编辑' : '编辑兴趣'}
                  </button>
                  <button className="profile-card__cta">
                    {isSelected ? '已选择' : '选择此画像'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
