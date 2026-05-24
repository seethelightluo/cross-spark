import { chatCompletion } from '../ai_service/aiClient.js'
import { buildMessages } from '../ai_service/prompts.js'
import { parseJSONResponse } from '../ai_service/responseParser.js'
import { getMockGraph } from '../ai_service/mockData.js'
import { generateId } from '../common/utils/formatters.js'

// ── Module-level cache ────────────────────────────────────────
const GRAPH_STORAGE_KEY = 'agent_graph_cache'

function loadGraphCache() {
  if (typeof window === 'undefined' || !window.localStorage) return new Map()
  try {
    const data = localStorage.getItem(GRAPH_STORAGE_KEY)
    if (!data) return new Map()
    return new Map(JSON.parse(data))
  } catch {
    return new Map()
  }
}

function saveGraphCache(cache) {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    const entries = Array.from(cache.entries())
    localStorage.setItem(GRAPH_STORAGE_KEY, JSON.stringify(entries))
  } catch (err) {
    console.error('[GraphGenerator] Failed to save graph cache:', err)
  }
}

const graphCache = loadGraphCache()

// ── Configuration ─────────────────────────────────────────────
const LAYOUT_CONFIG = {
  levelHeight: 130,       // vertical spacing between depth levels
  minNodeSpacing: 160,    // minimum horizontal distance between nodes at same level
  canvasPadding: 100,     // padding from canvas edge
}

// ── Public API ────────────────────────────────────────────────

const getActiveProfileId = () => {
  if (typeof window === 'undefined' || !window.localStorage) return 'default'
  return localStorage.getItem('active_profile_id') || 'default'
}

/**
 * Generate graph data for a topic by calling the AI service.
 * Falls back to mock data when AI fails or is unavailable.
 */
export async function generateGraph(topic) {
  const profileId = getActiveProfileId()
  const cacheKey = `graph:${profileId}:${topic}`
  if (graphCache.has(cacheKey)) {
    return graphCache.get(cacheKey)
  }

  try {
    const messages = buildMessages('GRAPH_DECOMPOSITION', { topic })
    const raw = await chatCompletion(messages, { maxTokens: 6000 })
    const parsed = parseJSONResponse(raw)

    if (!parsed || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
      throw new Error('Invalid graph response structure')
    }

    const standardized = standardizeGraphData(parsed)
    graphCache.set(cacheKey, standardized)
    saveGraphCache(graphCache)
    return standardized
  } catch (err) {
    console.warn('[GraphGenerator] AI generation failed, falling back to mock:', err.message)
    const mock = getMockGraph(topic)
    const standardized = standardizeGraphData(mock)
    graphCache.set(cacheKey, standardized)
    saveGraphCache(graphCache)
    return standardized
  }
}

/**
 * Expand a single node by generating sub-graph for that node's topic.
 * Returns new nodes/edges that connect as children of the expanded node.
 */
export async function expandNode(nodeId, topic, existingNodes, existingEdges) {
  const profileId = getActiveProfileId()
  const cacheKey = `expand:${profileId}:${nodeId}:${topic}`
  if (graphCache.has(cacheKey)) {
    return graphCache.get(cacheKey)
  }

  try {
    const messages = buildMessages('GRAPH_DECOMPOSITION', { topic })
    const raw = await chatCompletion(messages, { maxTokens: 6000 })
    const parsed = parseJSONResponse(raw)

    if (!parsed || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
      throw new Error('Invalid expand response structure')
    }

    const result = mergeExpandedData(nodeId, parsed, existingNodes, existingEdges)
    graphCache.set(cacheKey, result)
    saveGraphCache(graphCache)
    return result
  } catch (err) {
    console.warn('[GraphGenerator] Expand failed, generating local sub-graph:', err.message)
    const result = generateLocalSubGraph(nodeId, topic, existingNodes, existingEdges)
    graphCache.set(cacheKey, result)
    saveGraphCache(graphCache)
    return result
  }
}

/**
 * Convert raw AI/mock data into standardized {nodes, edges} with positions.
 */
export function standardizeGraphData(rawData) {
  if (!rawData) return { nodes: [], edges: [] }

  const nodes = (rawData.nodes || []).map((n, i) => ({
    id: n.id || `n_${i}`,
    label: n.label || `Node ${i + 1}`,
    description: n.description || '',
    type: ['process', 'concept', 'detail'].includes(n.type) ? n.type : 'detail',
    canExpand: n.canExpand ?? false,
    x: 0,
    y: 0,
  }))

  const edges = (rawData.edges || []).map((e, i) => ({
    id: e.id || `e_${i}`,
    source: e.source,
    target: e.target,
    type: ['flow', 'cause', 'compose'].includes(e.type) ? e.type : 'flow',
    label: e.label || '',
  }))

  const positioned = calculateTreeLayout(nodes, edges)
  return positioned
}

// ── Tree Layout Algorithm ─────────────────────────────────────

/**
 * Assign x,y positions to nodes based on tree depth and breadth.
 *
 * 1. Find root node (no incoming edges, or first node).
 * 2. BFS to assign depth levels.
 * 3. At each depth, spread nodes evenly horizontally, centered.
 */
export function calculateTreeLayout(nodes, edges) {
  if (nodes.length === 0) return { nodes: [], edges }

  const nodeMap = new Map()
  nodes.forEach(n => nodeMap.set(n.id, { ...n, depth: 0 }))

  // Build adjacency: incoming edges per node
  const incoming = new Map()
  const children = new Map()
  nodes.forEach(n => {
    incoming.set(n.id, [])
    children.set(n.id, [])
  })

  edges.forEach(e => {
    if (incoming.has(e.target)) {
      incoming.get(e.target).push(e.source)
    }
    if (children.has(e.source)) {
      children.get(e.source).push(e.target)
    }
  })

  // 1. Find root: node with no incoming edges, or first node
  let rootId = nodes[0].id
  for (const n of nodes) {
    if (incoming.get(n.id).length === 0) {
      rootId = n.id
      break
    }
  }

  // 2. BFS to assign depths
  const visited = new Set()
  const queue = [{ id: rootId, depth: 0 }]
  visited.add(rootId)

  while (queue.length > 0) {
    const { id, depth } = queue.shift()
    nodeMap.get(id).depth = depth

    const childIds = children.get(id) || []
    for (const childId of childIds) {
      if (!visited.has(childId)) {
        visited.add(childId)
        queue.push({ id: childId, depth: depth + 1 })
      }
    }
  }

  // Handle any disconnected nodes: assign them to depth 0
  for (const [id, n] of nodeMap) {
    if (!visited.has(id)) {
      n.depth = 0
    }
  }

  // 3. Group nodes by depth level
  const levels = new Map()
  for (const [id, n] of nodeMap) {
    if (!levels.has(n.depth)) levels.set(n.depth, [])
    levels.get(n.depth).push(id)
  }

  // Sort depth keys
  const sortedDepths = [...levels.keys()].sort((a, b) => a - b)

  // 4. Assign positions
  const maxDepth = sortedDepths[sortedDepths.length - 1] || 0
  const { levelHeight, minNodeSpacing, canvasPadding } = LAYOUT_CONFIG

  // Estimate total width needed
  let maxLevelSize = 0
  for (const [, ids] of levels) {
    if (ids.length > maxLevelSize) maxLevelSize = ids.length
  }
  const totalWidth = Math.max(maxLevelSize * minNodeSpacing, 400)
  const centerX = totalWidth / 2 + canvasPadding

  for (const depth of sortedDepths) {
    const ids = levels.get(depth)
    const count = ids.length
    const y = canvasPadding + depth * levelHeight

    // Spread nodes evenly across totalWidth, centered
    for (let i = 0; i < count; i++) {
      const spacing = totalWidth / (count + 1)
      const x = canvasPadding + spacing * (i + 1)

      const n = nodeMap.get(ids[i])
      n.x = x
      n.y = y
    }
  }

  const positionedNodes = [...nodeMap.values()]
  return { nodes: positionedNodes, edges }
}

// ── Internal Helpers ──────────────────────────────────────────

/**
 * Merge expanded sub-graph data into the existing graph.
 * Generates new unique IDs for the expanded nodes and re-wires edges
 * so that new nodes are children of the expanded node.
 */
function mergeExpandedData(parentId, rawSubGraph, existingNodes, existingEdges) {
  const existingIds = new Set(existingNodes.map(n => n.id))

  // Create new nodes with unique IDs
  const newNodeMap = new Map()
  const newNodes = (rawSubGraph.nodes || []).map((n, i) => {
    let newId = n.id
    if (existingIds.has(newId)) {
      newId = `${n.id}_${generateId()}`
    }
    const node = {
      id: newId,
      label: n.label || `Sub ${i + 1}`,
      description: n.description || '',
      type: ['process', 'concept', 'detail'].includes(n.type) ? n.type : 'detail',
      canExpand: n.canExpand ?? false,
      x: 0,
      y: 0,
    }
    newNodeMap.set(n.id, newId)
    return node
  })

  // Create new edges, remapping source/target IDs
  const newEdges = []
  const rawEdges = rawSubGraph.edges || []

  // First edge from root of sub-graph to parent
  const subRoot = rawSubGraph.nodes?.[0]
  if (subRoot) {
    newEdges.push({
      id: `e_${generateId()}`,
      source: parentId,
      target: newNodeMap.get(subRoot.id),
      type: 'compose',
      label: '展开',
    })
  }

  // Remaining edges
  for (const e of rawEdges) {
    const sourceId = newNodeMap.get(e.source)
    const targetId = newNodeMap.get(e.target)
    if (sourceId && targetId) {
      newEdges.push({
        id: e.id || `e_${generateId()}`,
        source: sourceId,
        target: targetId,
        type: ['flow', 'cause', 'compose'].includes(e.type) ? e.type : 'flow',
        label: e.label || '',
      })
    }
  }

  // Merge with existing and recalculate layout
  const mergedNodes = [...existingNodes, ...newNodes]
  // Mark the expanded node as no longer expandable
  for (const n of mergedNodes) {
    if (n.id === parentId) {
      n.canExpand = false
      break
    }
  }
  const mergedEdges = [...existingEdges, ...newEdges]

  return calculateTreeLayout(mergedNodes, mergedEdges)
}

/**
 * Generate a simple local sub-graph when AI is not available.
 * Creates a few child nodes from the parent topic.
 */
function generateLocalSubGraph(parentId, topic, existingNodes, existingEdges) {
  const subTopics = [
    { label: `${topic}·基础`, type: 'concept' },
    { label: `${topic}·应用`, type: 'process' },
    { label: `${topic}·关键点`, type: 'detail' },
  ]

  const newNodes = subTopics.map((st, i) => ({
    id: `${parentId}_sub_${i}`,
    label: st.label.slice(0, 12),
    description: `${st.label}的详细内容`,
    type: st.type,
    canExpand: false,
    x: 0,
    y: 0,
  }))

  const newEdges = newNodes.map(n => ({
    id: `e_${generateId()}`,
    source: parentId,
    target: n.id,
    type: 'compose',
    label: '包含',
  }))

  const mergedNodes = [...existingNodes, ...newNodes]
  for (const n of mergedNodes) {
    if (n.id === parentId) {
      n.canExpand = false
      break
    }
  }
  const mergedEdges = [...existingEdges, ...newEdges]

  return calculateTreeLayout(mergedNodes, mergedEdges)
}
