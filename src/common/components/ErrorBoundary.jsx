import React from 'react'

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
    this.props.onRetry?.()
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleRetry)
      }
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: 'var(--spacing-xl)', gap: 16,
          textAlign: 'center', minHeight: 200,
        }}>
          <div style={{ fontSize: 48 }}>😅</div>
          <h3 style={{ color: 'var(--color-text)' }}>出了点小问题</h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.875rem', maxWidth: 300 }}>
            {this.state.error?.message || '页面加载失败，请稍后重试'}
          </p>
          <button
            onClick={this.handleRetry}
            style={{
              padding: '8px 24px', borderRadius: 'var(--radius-full)',
              background: 'var(--gradient-primary)', color: '#fff',
              fontWeight: 500, fontSize: '0.875rem',
            }}
          >
            重新加载
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
