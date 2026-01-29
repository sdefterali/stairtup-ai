import {
  setDocument,
  getDocument,
  queryCollection,
  where,
  orderBy,
} from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { chat as aiChat } from '@/core/ai-engine/engine'
import type { Conversation, ChatMessage } from './types'
import type { AIMessage } from '@/core/ai-engine/types'

export async function createConversation(
  projectId: string,
  userId: string,
  title: string,
  moduleContext?: string,
): Promise<string> {
  const id = crypto.randomUUID()
  const conv: Omit<Conversation, 'createdAt' | 'updatedAt'> & {
    createdAt: ReturnType<typeof serverTimestamp>
    updatedAt: ReturnType<typeof serverTimestamp>
  } = {
    userId,
    projectId,
    title,
    type: moduleContext ? 'module-assist' : 'mentor',
    moduleContext,
    messages: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    messageCount: 0,
  }
  await setDocument(`projects/${projectId}/conversations`, id, conv)
  return id
}

export async function getConversation(
  projectId: string,
  conversationId: string,
): Promise<Conversation | null> {
  return getDocument<Conversation>(`projects/${projectId}/conversations`, conversationId)
}

export async function getConversations(
  projectId: string,
  userId: string,
): Promise<(Conversation & { id: string })[]> {
  return queryCollection<Conversation>(
    `projects/${projectId}/conversations`,
    where('userId', '==', userId),
    orderBy('updatedAt', 'desc'),
  )
}

export async function sendMessage(
  projectId: string,
  conversationId: string,
  userMessage: string,
  conversationHistory: ChatMessage[],
): Promise<string> {
  // Convert to AI message format
  const messages: AIMessage[] = conversationHistory.map((m) => ({
    role: m.role,
    content: m.content,
  }))
  messages.push({ role: 'user', content: userMessage })

  try {
    // Call AI engine through Cloud Function
    const response = await aiChat(projectId, 'mentor', messages, conversationId)
    return response.content
  } catch {
    // Cloud Function unavailable (emulator not built, no API keys, etc.)
    // Return a dev-mode stub response so the UI flow works
    if (import.meta.env.DEV) {
      return getDevResponse(userMessage)
    }
    throw new Error('AI backend unavailable')
  }
}

function getDevResponse(userMessage: string): string {
  const msg = userMessage.toLowerCase()

  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey') || msg.includes('merhaba')) {
    return "Hey there! I'm Spark, your AI startup mentor. In production I'll be powered by real AI — right now you're seeing dev-mode responses. What's on your mind?"
  }
  if (msg.includes('idea') || msg.includes('validate')) {
    return "Great question! Idea validation is crucial. Start by identifying your target customer's #1 pain point, then talk to at least 10 potential users before building anything. Want me to help you draft interview questions?"
  }
  if (msg.includes('market') || msg.includes('competitor')) {
    return "Understanding your market is key. I'd recommend mapping out your TAM/SAM/SOM and identifying 3-5 direct competitors. Check out the Market Intel module in Idea Forge to get started!"
  }
  if (msg.includes('pitch') || msg.includes('investor') || msg.includes('fund')) {
    return "For fundraising prep, focus on: 1) Clear problem/solution fit, 2) Traction metrics, 3) Market size, 4) Team strengths. The Pitch Deck module (coming soon) will help you build a compelling narrative."
  }
  return `That's a great topic to explore! As your AI mentor, I'd normally give you a detailed, context-aware response here. This is a dev-mode placeholder — connect your AI provider keys in SuperAdmin > AI Brains to enable full Spark functionality.\n\nIn the meantime, try exploring the Idea Forge module to build out your startup profile!`
}
