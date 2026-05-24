import React, { useState, useEffect } from 'react'

const DEFAULT_QUESTIONS = [
  { text: '为什么？', direction: 'reasoning' },
  { text: '有实际案例吗？', direction: 'examples' },
  { text: '和我有什么关系？', direction: 'personal' },
  { text: '最新进展是什么？', direction: 'latest' },
]

export function QuickQuestions({ card, onQuestionClick }) {
  const [selected, setSelected] = useState(null)
  const [questions, setQuestions] = useState(DEFAULT_QUESTIONS)

  useEffect(() => {
    if (card?.tags?.length > 0) {
      const dynamic = []
      if (card.noveltyScore >= 8) {
        dynamic.push({ text: '这个观点有争议吗？', direction: 'debate' })
      }
      if (card.sourceDomains?.length >= 2) {
        dynamic.push({ text: `${card.sourceDomains[0]}还有什么关联？`, direction: 'expand' })
      }
      setQuestions([...dynamic.slice(0, 1), ...DEFAULT_QUESTIONS.slice(0, 3)])
    }
  }, [card])

  const handleClick = (q) => {
    setSelected(q.text)
    onQuestionClick?.(q, card)
    setTimeout(() => setSelected(null), 500)
  }

  return (
    <div style={{ marginBottom: 'var(--spacing-md)' }}>
      <div style={{
        fontSize: '0.75rem', color: 'var(--color-text-muted)',
        marginBottom: 'var(--spacing-sm)', fontWeight: 500,
      }}>
        快速探索
      </div>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {questions.map((q, i) => (
          <button
            key={i}
            onClick={() => handleClick(q)}
            style={{
              padding: '6px 14px', borderRadius: 'var(--radius-full)',
              background: selected === q.text ? 'rgba(168, 85, 247, 0.2)' : 'var(--glass-bg)',
              border: `1px solid ${selected === q.text ? 'rgba(168, 85, 247, 0.4)' : 'var(--glass-border)'}`,
              color: selected === q.text ? '#c084fc' : 'var(--color-text-secondary)',
              fontSize: '0.8rem', fontWeight: 400,
              transition: 'all var(--duration-fast) var(--ease-out)',
              whiteSpace: 'nowrap',
            }}
          >
            {q.text}
          </button>
        ))}
      </div>
    </div>
  )
}
