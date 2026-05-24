import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { generateGraph, expandNode } from './GraphGenerator.js'
import GraphNode from './GraphNode.jsx'
import { Loading } from '../common/components/Loading.jsx'
import { recordExploration } from '../enhancements/agent_memory/AgentMemory.js'
import './graph.css'

// ── SVG Arrowhead Marker Ids ──────────────────────────────────
const ARROW_MARKER_MAP = {
  flow:    'arrow-flow',
  cause:   'arrow-cause',
  compose: null, // no arrowhead
}

// ── Node icon map for detail panel ────────────────────────────
const NODE_TYPE_LABELS = {
  process: '流程',
  concept: '概念',
  detail:  '细节',
}

export default function GraphView() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const topic = searchParams.get('topic') || '知识图谱'

  // ── State ─────────────────────────────────────────────────
  const [graphData, setGraphData] = useState({ nodes: [], edges: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedNodeId, setSelectedNodeId] = useState(null)
  const [expandedNodeId, setExpandedNodeId] = useState(null)
  const [expanding, setExpanding] = useState(false)
  const [enteredNodeIds, setEnteredNodeIds] = useState(new Set())
  const [detailPanelVisible, setDetailPanelVisible] = useState(false)

  // ── Refs ──────────────────────────────────────────────────
  const svgRef = useRef(null)
  const wrapperRef = useRef(null)
  const panState = useRef({
    offset: { x: 0, y: 0 },
    scale: 1,
    dragging: false,
    lastX: 0,
    lastY: 0,
  })
  const [, forceUpdate] = useState(0)
  const entryTimers = useRef([])

  // ── Derived ───────────────────────────────────────────────
  const selectedNode = useMemo(
    () => graphData.nodes.find(n => n.id === selectedNodeId) || null,
    [graphData.nodes, selectedNodeId]
  )

  const connectedEdges = useMemo(() => {
    if (!selectedNodeId) return []
    return graphData.edges.filter(
      e => e.source === selectedNodeId || e.target === selectedNodeId
    )
  }, [graphData.edges, selectedNodeId])

  // ── Centering helper ──────────────────────────────────────
  const centerGraph = useCallback(() => {
    if (graphData.nodes.length === 0 || !wrapperRef.current) return
    const rect = wrapperRef.current.getBoundingClientRect()
    const wrapperW = rect.width
    const wrapperH = rect.height

    const xs = graphData.nodes.map(n => n.x)
    const ys = graphData.nodes.map(n => n.y)
    const minX = Math.min(...xs)
    const maxX = Math.max(...xs)
    const minY = Math.min(...ys)
    const maxY = Math.max(...ys)

    const graphCX = (minX + maxX) / 2
    const graphCY = (minY + maxY) / 2

    const pan = panState.current
    pan.offset.x = wrapperW / 2 - graphCX * pan.scale
    pan.offset.y = wrapperH / 2 - graphCY * pan.scale
    forceUpdate(v => v + 1)
  }, [graphData.nodes])

  // ── Load graph data ───────────────────────────────────────
  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await generateGraph(topic)
        if (!cancelled) {
          setGraphData(data)
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || '图谱生成失败')
          setLoading(false)
        }
      }
    }

    load()
    return () => { cancelled = true }
  }, [topic])

  // ── Center once after data loads ──────────────────────────
  useEffect(() => {
    if (graphData.nodes.length > 0 && !loading) {
      // Slight delay to ensure DOM has dimensions
      const timer = setTimeout(centerGraph, 50)
      return () => clearTimeout(timer)
    }
  }, [graphData.nodes, loading, centerGraph])

  // ── Staggered entry animation ─────────────────────────────
  useEffect(() => {
    entryTimers.current.forEach(t => clearTimeout(t))
    entryTimers.current = []
    setEnteredNodeIds(new Set())

    if (loading || graphData.nodes.length === 0) return

    // Sort nodes by depth for stagger
    const sorted = [...graphData.nodes].sort((a, b) => (a.depth || 0) - (b.depth || 0))

    sorted.forEach((node, i) => {
      const timer = setTimeout(() => {
        setEnteredNodeIds(prev => new Set([...prev, node.id]))
      }, 80 * i + 100)
      entryTimers.current.push(timer)
    })

    return () => {
      entryTimers.current.forEach(t => clearTimeout(t))
    }
  }, [graphData.nodes, loading])

  // ── Pan handlers ──────────────────────────────────────────
  const handlePointerDown = useCallback((e) => {
    // Only pan on empty canvas, not on nodes
    if (e.target.closest('.graph-node')) return
    panState.current.dragging = true
    panState.current.lastX = e.clientX
    panState.current.lastY = e.clientY
  }, [])

  const handlePointerMove = useCallback((e) => {
    const pan = panState.current
    if (!pan.dragging) return
    const dx = e.clientX - pan.lastX
    const dy = e.clientY - pan.lastY
    pan.offset.x += dx
    pan.offset.y += dy
    pan.lastX = e.clientX
    pan.lastY = e.clientY
    forceUpdate(v => v + 1)
  }, [])

  const handlePointerUp = useCallback(() => {
    panState.current.dragging = false
  }, [])

  // ── Zoom handler ──────────────────────────────────────────
  const handleWheel = useCallback((e) => {
    e.preventDefault()
    const pan = panState.current
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = Math.min(Math.max(pan.scale * delta, 0.2), 3)
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (!rect) return

    // Zoom toward cursor position
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    pan.offset.x = mouseX - (mouseX - pan.offset.x) * (newScale / pan.scale)
    pan.offset.y = mouseY - (mouseY - pan.offset.y) * (newScale / pan.scale)
    pan.scale = newScale
    forceUpdate(v => v + 1)
  }, [])

  // Attach wheel listener with passive:false so we can preventDefault
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [handleWheel])

  // ── Pinch zoom (touch) ────────────────────────────────────
  const touchState = useRef({ initialDist: 0, initialScale: 1 })

  const handleTouchStart = useCallback((e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      touchState.current.initialDist = Math.sqrt(dx * dx + dy * dy)
      touchState.current.initialScale = panState.current.scale
    }
  }, [])

  const handleTouchMove = useCallback((e) => {
    if (e.touches.length === 2) {
      e.preventDefault()
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.sqrt(dx * dx + dy * dy)
      const ratio = dist / touchState.current.initialDist
      const newScale = Math.min(Math.max(touchState.current.initialScale * ratio, 0.2), 3)
      panState.current.scale = newScale
      forceUpdate(v => v + 1)
    }
  }, [])

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    el.addEventListener('touchmove', handleTouchMove, { passive: false })
    return () => el.removeEventListener('touchmove', handleTouchMove)
  }, [handleTouchMove])

  // ── Toolbar actions ───────────────────────────────────────
  const handleZoomIn = useCallback(() => {
    const pan = panState.current
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = rect.width / 2
    const cy = rect.height / 2
    const newScale = Math.min(pan.scale * 1.3, 3)
    pan.offset.x = cx - (cx - pan.offset.x) * (newScale / pan.scale)
    pan.offset.y = cy - (cy - pan.offset.y) * (newScale / pan.scale)
    pan.scale = newScale
    forceUpdate(v => v + 1)
  }, [])

  const handleZoomOut = useCallback(() => {
    const pan = panState.current
    const rect = wrapperRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = rect.width / 2
    const cy = rect.height / 2
    const newScale = Math.max(pan.scale * 0.7, 0.2)
    pan.offset.x = cx - (cx - pan.offset.x) * (newScale / pan.scale)
    pan.offset.y = cy - (cy - pan.offset.y) * (newScale / pan.scale)
    pan.scale = newScale
    forceUpdate(v => v + 1)
  }, [])

  const handleFullscreen = useCallback(() => {
    const el = wrapperRef.current
    if (!el) return
    if (document.fullscreenElement) {
      document.exitFullscreen()
    } else {
      el.requestFullscreen?.()
    }
  }, [])

  // ── Node interaction ──────────────────────────────────────
  const handleNodeClick = useCallback((nodeId) => {
    setSelectedNodeId(prev => prev === nodeId ? null : nodeId)
    setDetailPanelVisible(true)
  }, [])

  const handleNodeDoubleClick = useCallback(async (nodeId) => {
    const node = graphData.nodes.find(n => n.id === nodeId)
    if (!node || !node.canExpand) return

    setExpanding(true)
    setExpandedNodeId(nodeId)
    try {
      const result = await expandNode(nodeId, node.label, graphData.nodes, graphData.edges)
      setGraphData(result)
      setSelectedNodeId(null)
      setDetailPanelVisible(false)

      // Record deep dive to Agent Memory
      const topic = searchParams.get('topic') || node.label
      recordExploration(
        { id: nodeId, title: node.label, sourceDomains: [topic], summary: node.description },
        'deep_dived',
        { detail: `深入拆解了"${node.label}"节点` }
      )
    } catch (err) {
      console.error('Expand failed:', err)
    } finally {
      setExpanding(false)
      setExpandedNodeId(null)
    }
  }, [graphData, searchParams])

  const handleNodeExpand = useCallback((nodeId) => {
    handleNodeDoubleClick(nodeId)
  }, [handleNodeDoubleClick])

  const handleCanvasClick = useCallback(() => {
    setSelectedNodeId(null)
    setDetailPanelVisible(false)
  }, [])

  // ── Close detail panel ────────────────────────────────────
  const closeDetailPanel = useCallback(() => {
    setDetailPanelVisible(false)
    setSelectedNodeId(null)
  }, [])

  // ── Navigate back ─────────────────────────────────────────
  const handleBack = useCallback(() => navigate(-1), [navigate])
  const handleClose = useCallback(() => navigate(-1), [navigate])

  // ── Render transform string ───────────────────────────────
  const pan = panState.current
  const transformStr = `translate(${pan.offset.x}, ${pan.offset.y}) scale(${pan.scale})`

  // ── Build edge paths ──────────────────────────────────────
  const nodePositions = useMemo(() => {
    const map = new Map()
    graphData.nodes.forEach(n => map.set(n.id, { x: n.x, y: n.y, type: n.type }))
    return map
  }, [graphData.nodes])

  const edgePaths = useMemo(() => {
    return graphData.edges.map(e => {
      const src = nodePositions.get(e.source)
      const tgt = nodePositions.get(e.target)
      if (!src || !tgt) return null

      // Calculate control points for a smooth curve
      const dx = tgt.x - src.x
      const dy = tgt.y - src.y
      const midY = (src.y + tgt.y) / 2
      const path = `M ${src.x} ${src.y} C ${src.x} ${midY}, ${tgt.x} ${midY}, ${tgt.x} ${tgt.y}`

      return {
        ...e,
        path,
        markerEnd: ARROW_MARKER_MAP[e.type] ? `url(#${ARROW_MARKER_MAP[e.type]})` : undefined,
      }
    }).filter(Boolean)
  }, [graphData.edges, nodePositions])

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="graph-view">
      {/* Top Bar */}
      <div className="graph-top-bar">
        <button className="graph-top-bar__back" onClick={handleBack} title="返回">
          ←
        </button>
        <span className="graph-top-bar__title">{topic}</span>
        <button className="graph-top-bar__close" onClick={handleClose} title="关闭">
          ✕
        </button>
      </div>

      {/* Canvas */}
      <div
        className="graph-canvas-wrapper"
        ref={wrapperRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onTouchStart={handleTouchStart}
        onClick={handleCanvasClick}
      >
        {/* Info badge */}
        {!loading && graphData.nodes.length > 0 && (
          <div className="graph-info-badge">
            {graphData.nodes.length} 节点 · {graphData.edges.length} 连线
          </div>
        )}

        {/* SVG Canvas */}
        <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg">
          <defs>
            {/* Sky blue gradient for process nodes */}
            <linearGradient id="gradient-process" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(200, 80%, 55%)" />
              <stop offset="100%" stopColor="hsl(210, 75%, 60%)" />
            </linearGradient>
            {/* Coral gradient for concept nodes */}
            <linearGradient id="gradient-concept" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(16, 85%, 60%)" />
              <stop offset="100%" stopColor="hsl(25, 80%, 62%)" />
            </linearGradient>
            {/* Glow filter */}
            <filter id="node-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {/* Arrowheads */}
            <marker id="arrow-flow" viewBox="0 0 10 10" refX="10" refY="5"
              markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(200, 75%, 55%)" />
            </marker>
            <marker id="arrow-cause" viewBox="0 0 10 10" refX="10" refY="5"
              markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(16, 80%, 58%)" />
            </marker>
          </defs>

          <g transform={transformStr}>
            {/* Edges */}
            {edgePaths.map((e, i) => (
              <g key={e.id}>
                <path
                  className={`graph-edge graph-edge--${e.type} graph-edge--entering`}
                  d={e.path}
                  markerEnd={e.markerEnd}
                  style={{ animationDelay: `${i * 50 + 200}ms` }}
                />
                {e.label && (
                  <text
                    className="graph-edge--label"
                    x={(nodePositions.get(e.source)?.x + nodePositions.get(e.target)?.x) / 2 || 0}
                    y={(nodePositions.get(e.source)?.y + nodePositions.get(e.target)?.y) / 2 - 8 || 0}
                  >
                    {e.label}
                  </text>
                )}
              </g>
            ))}

            {/* Nodes */}
            {graphData.nodes.map((node, i) => (
              <GraphNode
                key={node.id}
                node={node}
                isSelected={selectedNodeId === node.id}
                entered={enteredNodeIds.has(node.id)}
                animDelay={i * 80}
                onClick={handleNodeClick}
                onDoubleClick={handleNodeDoubleClick}
                onExpand={handleNodeExpand}
              />
            ))}
          </g>
        </svg>

        {/* Loading overlay */}
        {loading && (
          <div className="graph-loading-overlay">
            <Loading size="lg" />
            <span className="graph-loading-overlay__text">正在生成知识图谱...</span>
          </div>
        )}

        {/* Expanding overlay (subtle) */}
        {expanding && (
          <div className="graph-loading-overlay" style={{ background: 'rgba(8, 8, 15, 0.5)' }}>
            <Loading size="md" />
            <span className="graph-loading-overlay__text">正在展开节点...</span>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="graph-loading-overlay">
            <span style={{ color: 'var(--color-accent)', marginBottom: 12 }}>{error}</span>
            <button
              style={{
                padding: '8px 20px',
                background: 'var(--gradient-primary)',
                color: '#fff',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.875rem',
              }}
              onClick={() => window.location.reload()}
            >
              重试
            </button>
          </div>
        )}

        {/* Detail Panel */}
        {selectedNode && (
          <div className={`graph-detail-panel ${detailPanelVisible ? 'graph-detail-panel--visible' : ''}`}>
            <div className="graph-detail-panel__handle" />
            <div className="graph-detail-panel__header">
              <div className="graph-detail-panel__title">
                <span>{selectedNode.label}</span>
                <span className={`graph-detail-panel__type-badge graph-detail-panel__type-badge--${selectedNode.type}`}>
                  {NODE_TYPE_LABELS[selectedNode.type] || selectedNode.type}
                </span>
              </div>
              <button className="graph-detail-panel__close" onClick={closeDetailPanel}>✕</button>
            </div>
            <div className="graph-detail-panel__body">
              <p className="graph-detail-panel__description">
                {selectedNode.description || '暂无详细描述'}
              </p>

              {connectedEdges.length > 0 && (
                <div className="graph-detail-panel__meta">
                  {connectedEdges.map(e => {
                    const isSource = e.source === selectedNodeId
                    const otherId = isSource ? e.target : e.source
                    const other = graphData.nodes.find(n => n.id === otherId)
                    const direction = isSource ? '→' : '←'
                    return (
                      <span key={e.id} className="graph-detail-panel__edge-info">
                        {direction} {other?.label || otherId}
                        {e.label && ` (${e.label})`}
                      </span>
                    )
                  })}
                </div>
              )}

              {selectedNode.canExpand && (
                <button
                  className="graph-detail-panel__expand-btn"
                  onClick={() => handleNodeExpand(selectedNode.id)}
                  disabled={expanding}
                >
                  {expanding && expandedNodeId === selectedNode.id ? '展开中...' : '展开子图谱'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Toolbar */}
        {!loading && (
          <div className="graph-toolbar">
            <button className="graph-toolbar__btn" onClick={handleZoomIn} title="放大">+</button>
            <button className="graph-toolbar__btn" onClick={handleZoomOut} title="缩小">−</button>
            <button className="graph-toolbar__btn" onClick={centerGraph} title="居中">
              ⊙
            </button>
            <div className="graph-toolbar__separator" />
            <button className="graph-toolbar__btn" onClick={handleFullscreen} title="全屏">
              ⛶
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
