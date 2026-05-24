const API_KEY = import.meta.env.VITE_AI_API_KEY || ''
const BASE_URL = import.meta.env.VITE_AI_BASE_URL || 'https://api.openai.com/v1'
const MODEL = import.meta.env.VITE_AI_MODEL || 'gpt-4o'

const MAX_CONCURRENT = 3
let activeRequests = 0
const requestQueue = []

function enqueueRequest(fn) {
  return new Promise((resolve, reject) => {
    requestQueue.push({ fn, resolve, reject })
    processQueue()
  })
}

function processQueue() {
  while (activeRequests < MAX_CONCURRENT && requestQueue.length > 0) {
    const { fn, resolve, reject } = requestQueue.shift()
    activeRequests++
    fn()
      .then(resolve)
      .catch(reject)
      .finally(() => {
        activeRequests--
        processQueue()
      })
  }
}

async function retryWithBackoff(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn()
    } catch (err) {
      if (i === maxRetries - 1) throw err
      const delay = Math.pow(2, i) * 1000 + Math.random() * 500
      await new Promise(r => setTimeout(r, delay))
    }
  }
}

const cache = new Map()

export async function chatCompletion(messages, options = {}) {
  const useMock = import.meta.env.VITE_USE_MOCK === 'true'
  if (useMock) {
    const { getMockResponse } = await import('./mockData.js')
    return getMockResponse(messages, options)
  }

  const cacheKey = JSON.stringify({ messages, model: MODEL })
  if (cache.has(cacheKey)) return cache.get(cacheKey)

  return enqueueRequest(() => retryWithBackoff(async () => {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: options.temperature ?? 0.8,
        max_tokens: options.maxTokens ?? 4000,
      }),
      signal: options.signal ?? AbortSignal.timeout(120000),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error?.message || `API error: ${res.status}`)
    }

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content
    if (!content) throw new Error('Empty response from API')

    cache.set(cacheKey, content)
    return content
  }))
}

export async function streamChatCompletion(messages, { onChunk, onComplete, onError, signal }) {
  const useMock = import.meta.env.VITE_USE_MOCK === 'true'
  if (useMock) {
    const { getMockStreamResponse } = await import('./mockData.js')
    return getMockStreamResponse(messages, { onChunk, onComplete, onError })
  }

  try {
    const res = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.8,
        max_tokens: 2000,
        stream: true,
      }),
      signal,
    })

    if (!res.ok) throw new Error(`API error: ${res.status}`)

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let fullText = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value, { stream: true })
      const lines = chunk.split('\n').filter(l => l.startsWith('data: '))

      for (const line of lines) {
        const data = line.slice(6)
        if (data === '[DONE]') break
        try {
          const parsed = JSON.parse(data)
          const delta = parsed.choices?.[0]?.delta?.content || ''
          if (delta) {
            fullText += delta
            onChunk?.(delta, fullText)
          }
        } catch {}
      }
    }

    onComplete?.(fullText)
    return fullText
  } catch (err) {
    onError?.(err)
    throw err
  }
}
