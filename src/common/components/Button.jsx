import React from 'react'

const variants = {
  primary: {
    background: 'var(--gradient-primary)',
    color: '#fff',
    border: 'none',
  },
  secondary: {
    background: 'var(--glass-bg)',
    color: 'var(--color-text)',
    border: '1px solid var(--glass-border)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--color-text-secondary)',
    border: 'none',
  },
  icon: {
    background: 'transparent',
    color: 'var(--color-text-secondary)',
    border: 'none',
    padding: 8,
  },
}

const sizes = {
  sm: { padding: '6px 12px', fontSize: '0.75rem', borderRadius: 'var(--radius-sm)' },
  md: { padding: '10px 20px', fontSize: '0.875rem', borderRadius: 'var(--radius-md)' },
  lg: { padding: '14px 28px', fontSize: '1rem', borderRadius: 'var(--radius-lg)' },
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  onClick,
  className = '',
  style = {},
}) {
  return (
    <button
      className={`btn btn--${variant} ${className}`}
      onClick={onClick}
      disabled={disabled || isLoading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        fontWeight: 500,
        cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all var(--duration-fast) var(--ease-out)',
        ...variants[variant],
        ...sizes[size],
        ...style,
      }}
    >
      {isLoading && (
        <span style={{
          width: 14, height: 14,
          border: '2px solid currentColor',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
      )}
      {children}
    </button>
  )
}
