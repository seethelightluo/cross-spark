import React from 'react'

export function GlassPanel({
  children,
  blur = 12,
  opacity = 0.05,
  borderColor,
  className = '',
  style = {},
  onClick,
}) {
  return (
    <div
      className={`glass-panel ${className}`}
      onClick={onClick}
      style={{
        background: `rgba(255, 255, 255, ${opacity})`,
        backdropFilter: `blur(${blur}px)`,
        WebkitBackdropFilter: `blur(${blur}px)`,
        border: `1px solid ${borderColor || 'var(--glass-border)'}`,
        borderRadius: 'var(--radius-lg)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}
