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

  try {
    return await processAIRequest(data, userId)
  } catch (error) {
    console.error('[aiChat] Error:', error)
    throw new HttpsError(
      'internal',
      error instanceof Error ? error.message : 'AI chat failed',
      { originalError: error instanceof Error ? error.message : String(error) }
    )
  }
})

export const aiAnalyze = onCall(corsOptions, async (request) => {
  const userId = request.auth?.uid
  console.log('[aiAnalyze] Request received from user:', userId)

  if (!userId) throw new HttpsError('unauthenticated', 'Must be logged in')

  const data = request.data as AIRequestData
  console.log('[aiAnalyze] Request data:', {
    projectId: data.projectId,
    moduleId: data.moduleId,
    messagesCount: data.messages?.length,
    context: data.context,
  })

  if (!data.projectId || !data.messages?.length) {
    throw new HttpsError('invalid-argument', 'projectId and messages are required')
  }

  data.action = 'analyze'

  try {
    console.log('[aiAnalyze] Calling processAIRequest...')
    const result = await processAIRequest(data, userId)
    console.log('[aiAnalyze] processAIRequest completed successfully')
    return result
  } catch (error) {
    console.error('[aiAnalyze] Error caught:', error)
    console.error('[aiAnalyze] Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      type: typeof error,
      name: error instanceof Error ? error.name : undefined,
    })
    throw new HttpsError(
      'internal',
      error instanceof Error ? error.message : 'AI analysis failed',
      { originalError: error instanceof Error ? error.message : String(error) }
    )
  }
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
