import React from 'react'

export function AnimatedCard({
  children,
  variant = 'default',
  delay = 0,
  onClick,
  className = '',
  style = {},
  hoverable = true,
}) {
  const [isVisible, setIsVisible] = React.useState(false)
  const ref = React.useRef(null)

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), delay)
    return () => clearTimeout(timer)
  }, [delay])

  const variantStyle = {
    default: {
      background: 'var(--glass-bg)',
      backdropFilter: 'blur(var(--glass-blur))',
      WebkitBackdropFilter: 'blur(var(--glass-blur))',
      border: '1px solid var(--glass-border)',
    },
    highlighted: {
      background: 'rgba(168, 85, 247, 0.1)',
      backdropFilter: 'blur(var(--glass-blur))',
      WebkitBackdropFilter: 'blur(var(--glass-blur))',
      border: '1px solid rgba(168, 85, 247, 0.3)',
      boxShadow: 'var(--shadow-glow)',
    },
    compact: {
      background: 'var(--glass-bg)',
      border: '1px solid var(--glass-border)',
    },
  }

  return (
    <div
      ref={ref}
      className={`animated-card ${hoverable ? 'animated-card--hoverable' : ''} ${className}`}
      onClick={onClick}
      style={{
        borderRadius: 'var(--radius-lg)',
        padding: variant === 'compact' ? 'var(--spacing-sm)' : 'var(--spacing-md)',
        transition: 'all var(--duration-normal) var(--ease-out)',
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
        cursor: onClick ? 'pointer' : 'default',
        ...variantStyle[variant],
        ...style,
      }}
    >
      {children}
    </div>
  )
}
