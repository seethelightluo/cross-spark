import { getMemoryForPrompt } from './AgentMemory.js'

export function injectMemoryToPrompt(messages, profile = null) {
  const memoryContext = getMemoryForPrompt()

  if (!memoryContext) return messages

  const systemIndex = messages.findIndex(m => m.role === 'system')
  if (systemIndex === -1) return messages

  const updated = [...messages]
  updated[systemIndex] = {
    ...updated[systemIndex],
    content: updated[systemIndex].content + '\n\n【用户探索记忆】\n' + memoryContext,
  }

  return updated
}
