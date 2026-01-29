import { onCall, HttpsError } from 'firebase-functions/v2/https'
import { processAIRequest } from './engine'
import type { AIRequestData } from './types'

// CORS configuration - allow all origins for emulator
const corsOptions = {
  cors: true, // Allow all origins (required for emulator)
}

export const aiChat = onCall(corsOptions, async (request) => {
  const userId = request.auth?.uid
  if (!userId) throw new HttpsError('unauthenticated', 'Must be logged in')

  const data = request.data as AIRequestData
  if (!data.projectId || !data.messages?.length) {
    throw new HttpsError('invalid-argument', 'projectId and messages are required')
  }

  data.action = 'chat'
  data.moduleId = data.moduleId || 'mentor'

  return processAIRequest(data, userId)
})

export const aiAnalyze = onCall(corsOptions, async (request) => {
  const userId = request.auth?.uid
  if (!userId) throw new HttpsError('unauthenticated', 'Must be logged in')

  const data = request.data as AIRequestData
  if (!data.projectId || !data.messages?.length) {
    throw new HttpsError('invalid-argument', 'projectId and messages are required')
  }

  data.action = 'analyze'
  return processAIRequest(data, userId)
})

export const aiGenerate = onCall(corsOptions, async (request) => {
  const userId = request.auth?.uid
  if (!userId) throw new HttpsError('unauthenticated', 'Must be logged in')

  const data = request.data as AIRequestData
  if (!data.projectId || !data.messages?.length) {
    throw new HttpsError('invalid-argument', 'projectId and messages are required')
  }

  data.action = 'generate'
  return processAIRequest(data, userId)
})

export const aiSuggest = onCall(corsOptions, async (request) => {
  const userId = request.auth?.uid
  if (!userId) throw new HttpsError('unauthenticated', 'Must be logged in')

  const data = request.data as AIRequestData
  if (!data.projectId || !data.messages?.length) {
    throw new HttpsError('invalid-argument', 'projectId and messages are required')
  }

  data.action = 'suggest'
  return processAIRequest(data, userId)
})
