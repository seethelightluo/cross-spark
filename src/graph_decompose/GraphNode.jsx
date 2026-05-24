import React, { memo, useCallback } from 'react'

const NODE_DIMENSIONS = {
  process: { width: 120, height: 56, rx: 12 },
  concept: { radius: 36 },
  detail:  { width: 100, height: 44, rx: 8 },
}

const NODE_ICONS = {
  process: '⚙',
  concept: '◆',
  detail:  '▪',
}

function truncateLabel(label, maxLen = 12) {
  if (!label) return ''
  return label.length > maxLen ? label.slice(0, maxLen) + '...' : label
}

function GraphNode({
  node,
  isSelected = false,
  entered = false,
  animDelay = 0,
  onClick,
  onDoubleClick,
  onExpand,
}) {
  const { id, label, type = 'detail', canExpand = false, x = 0, y = 0 } = node
  const dim = NODE_DIMENSIONS[type] || NODE_DIMENSIONS.detail
  const icon = NODE_ICONS[type] || NODE_ICONS.detail
  const truncated = truncateLabel(label)

  const handleClick = useCallback((e) => {
    e.stopPropagation()
    onClick?.(id)
  }, [id, onClick])

  const handleDoubleClick = useCallback((e) => {
    e.stopPropagation()
    if (canExpand) {
      onDoubleClick?.(id)
    }
  }, [id, canExpand, onDoubleClick])

  const handleExpandClick = useCallback((e) => {
    e.stopPropagation()
    if (canExpand) {
      onExpand?.(id)
    }
  }, [id, canExpand, onExpand])

  const animClass = entered ? 'graph-node--entered' : 'graph-node--entering'
  const selectedClass = isSelected ? 'graph-node--selected' : ''

  if (type === 'concept') {
    const r = dim.radius
    return (
      <g
        className={`graph-node ${animClass} ${selectedClass}`}
        transform={`translate(${x}, ${y})`}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
        style={{
          '--x': `${x}px`,
          '--y': `${y}px`,
          animationDelay: `${animDelay}ms`
        }}
        data-node-id={id}
      >
        {/* Glow (selected state) */}
        <circle
          className="graph-node__glow--concept"
          cx={0}
          cy={0}
          r={r + 4}
        />
        {/* Border */}
        <circle
          className="graph-node__border--concept"
          cx={0}
          cy={0}
          r={r}
        />
        {/* Fill */}
        <circle
          className="graph-node__fill--concept"
          cx={0}
          cy={0}
          r={r - 2.5}
        />
        {/* Icon */}
        <text className="graph-node__icon" x={0} y={-10}>
          {icon}
        </text>
        {/* Label */}
        <text className="graph-node__label" x={0} y={8}>
          {truncated}
        </text>
        {/* Expand indicator */}
        {canExpand && (
          <g
            transform={`translate(${r - 6}, ${r - 6})`}
            onClick={handleExpandClick}
          >
            <circle className="graph-node__expand-circle" cx={0} cy={0} r={9} />
            <text className="graph-node__expand" x={0} y={0.5}>+</text>
          </g>
        )}
      </g>
    )
  }

  // process or detail - rounded rect
  const w = dim.width
  const h = dim.height
  const rx = dim.rx
  const halfW = w / 2
  const halfH = h / 2

  return (
    <g
      className={`graph-node ${animClass} ${selectedClass}`}
      transform={`translate(${x}, ${y})`}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      style={{
        '--x': `${x}px`,
        '--y': `${y}px`,
        animationDelay: `${animDelay}ms`
      }}
      data-node-id={id}
    >
      {/* Glow (selected state) */}
      <rect
        className={`graph-node__glow--${type}`}
        x={-halfW - 4}
        y={-halfH - 4}
        width={w + 8}
        height={h + 8}
      />
      {/* Border */}
      <rect
        className={`graph-node__border--${type}`}
        x={-halfW}
        y={-halfH}
        width={w}
        height={h}
        rx={rx}
        ry={rx}
      />
      {/* Fill */}
      <rect
        className={`graph-node__fill--${type}`}
        x={-halfW + 2.5}
        y={-halfH + 2.5}
        width={w - 5}
        height={h - 5}
      />
      {/* Icon */}
      <text className="graph-node__icon" x={-halfW + 18} y={0}>
        {icon}
      </text>
      {/* Label */}
      <text className="graph-node__label" x={4} y={0}>
        {truncated}
      </text>
      {/* Expand indicator */}
      {canExpand && (
        <g
          transform={`translate(${halfW - 8}, ${-halfH + 8})`}
          onClick={handleExpandClick}
        >
          <circle className="graph-node__expand-circle" cx={0} cy={0} r={9} />
          <text className="graph-node__expand" x={0} y={0.5}>+</text>
        </g>
      )}
    </g>
  )
}

export default memo(GraphNode)
