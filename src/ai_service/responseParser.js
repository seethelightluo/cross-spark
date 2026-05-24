export function parseJSONResponse(text) {
  if (!text) return null

  let jsonStr = text.trim()

  // Extract JSON from markdown code blocks
  const codeBlockMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (codeBlockMatch) {
    jsonStr = codeBlockMatch[1].trim()
  }

  // Try to find JSON object or array
  const objectMatch = jsonStr.match(/\{[\s\S]*\}/)
  const arrayMatch = jsonStr.match(/\[[\s\S]*\]/)

  let candidate = jsonStr
  if (objectMatch) candidate = objectMatch[0]
  else if (arrayMatch) candidate = arrayMatch[0]

  try {
    return JSON.parse(candidate)
  } catch {
    return tryParseWithFixes(candidate)
  }
}

function tryParseWithFixes(str) {
  const fixes = [
    // Fix 1: Remove trailing commas before } or ]
    (s) => s.replace(/,\s*([}\]])/g, '$1'),
    // Fix 2: Remove JavaScript-style comments
    (s) => s.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, ''),
    // Fix 3: Replace single quotes with double quotes
    (s) => s.replace(/'([^']+)'/g, '"$1"'),
    // Fix 4: Add quotes around unquoted property names
    (s) => s.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)\s*:/g, '$1"$2":'),
  ]

  for (const fix of fixes) {
    try {
      return JSON.parse(fix(str))
    } catch {}
  }

  // Apply all fixes cumulatively
  let fixed = str
  for (const fix of fixes) {
    fixed = fix(fixed)
  }
  try {
    return JSON.parse(fixed)
  } catch {}

  // Try bracket-matching extraction
  try {
    const result = extractAndParse(str)
    if (result !== null) return result
  } catch {}

  // Try to repair truncated JSON by closing open structures
  try {
    const repaired = repairTruncatedJSON(str)
    if (repaired !== null) return repaired
  } catch {}

  console.error('Failed to parse AI response after all attempts')
  return null
}

function extractAndParse(str) {
  let startBrace = str.indexOf('{')
  let startBracket = str.indexOf('[')

  if (startBrace === -1 && startBracket === -1) return null

  let start, openChar, closeChar
  if (startBrace === -1) {
    start = startBracket; openChar = '['; closeChar = ']'
  } else if (startBracket === -1) {
    start = startBrace; openChar = '{'; closeChar = '}'
  } else {
    start = Math.min(startBrace, startBracket)
    openChar = start === startBrace ? '{' : '['
    closeChar = openChar === '{' ? '}' : ']'
  }

  let depth = 0
  let inString = false
  let escape = false

  for (let i = start; i < str.length; i++) {
    const ch = str[i]
    if (escape) { escape = false; continue }
    if (ch === '\\') { escape = true; continue }
    if (ch === '"') { inString = !inString; continue }
    if (inString) continue
    if (ch === '{' || ch === '[') depth++
    if (ch === '}' || ch === ']') {
      depth--
      if (depth === 0) {
        const extracted = str.slice(start, i + 1)
        const fixed = extracted.replace(/,\s*([}\]])/g, '$1')
        return JSON.parse(fixed)
      }
    }
  }

  return null
}

/**
 * Attempts to repair truncated JSON by closing open strings, arrays, and objects.
 */
function repairTruncatedJSON(str) {
  const startIdx = Math.min(
    str.indexOf('{') === -1 ? Infinity : str.indexOf('{'),
    str.indexOf('[') === -1 ? Infinity : str.indexOf('[')
  )
  if (startIdx === Infinity) return null

  let s = str.slice(startIdx)

  // Track state to know what's open
  const stack = []
  let inString = false
  let escape = false

  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (escape) { escape = false; continue }
    if (ch === '\\') { escape = true; continue }
    if (ch === '"') { inString = !inString; continue }
    if (inString) continue
    if (ch === '{' || ch === '[') stack.push(ch)
    if (ch === '}' || ch === ']') stack.pop()
  }

  // Close open string
  if (inString) {
    s += '"'
  }

  // Remove trailing incomplete key or key-value pair
  // Patterns: ,"key" or ,"key": or ,"key": "partial or ,"key": "val"
  s = s.replace(/,\s*"[^"]*"\s*:\s*$/, '')
  s = s.replace(/,\s*"[^"]*"\s*$/, '')
  // Also handle partial key: ,"ke
  s = s.replace(/,\s*"[^"]*$/, '')
  s = s.replace(/,\s*$/, '')

  // Close remaining open brackets
  while (stack.length > 0) {
    const opener = stack.pop()
    s += opener === '{' ? '}' : ']'
  }

  // Fix trailing commas
  s = s.replace(/,\s*([}\]])/g, '$1')

  try {
    return JSON.parse(s)
  } catch {
    return null
  }
}

export function validateResponse(data, requiredFields = []) {
  if (!data) return false
  return requiredFields.every(field => {
    const value = data[field]
    return value !== undefined && value !== null && value !== ''
  })
}

export function sanitizeContent(text, maxLen = 10000) {
  if (!text) return ''
  let sanitized = text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
  if (sanitized.length > maxLen) {
    sanitized = sanitized.slice(0, maxLen)
  }
  return sanitized
}

export function fillDefaults(data, defaults) {
  const result = { ...defaults }
  for (const key of Object.keys(defaults)) {
    if (data[key] !== undefined && data[key] !== null) {
      result[key] = data[key]
    }
  }
  return result
}
