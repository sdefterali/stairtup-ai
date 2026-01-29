import type { AIMessage } from './types'
import { PROMPTS } from './prompts'

interface ProjectContext {
  name: string
  description: string
  stage: string
  category: string
  overallProgress: number
  moduleProgress: Record<string, number>
}

interface ContextParams {
  moduleId: string
  action: string
  projectContext: ProjectContext
  currentPage?: string
  moduleData?: Record<string, unknown>
}

export function buildSystemMessages(params: ContextParams): AIMessage[] {
  const { moduleId, projectContext, currentPage, moduleData } = params

  const modulePrompt = PROMPTS[moduleId]
  const systemContent = modulePrompt
    ? modulePrompt(projectContext, moduleData)
    : defaultSystemPrompt(projectContext)

  const messages: AIMessage[] = [
    { role: 'system', content: systemContent },
  ]

  if (currentPage) {
    messages.push({
      role: 'system',
      content: `The user is currently on: ${currentPage}`,
    })
  }

  return messages
}

function defaultSystemPrompt(ctx: ProjectContext): string {
  return `You are Spark, an AI startup mentor on the Stairtup platform.

## Context
- Project: ${ctx.name}
- Description: ${ctx.description}
- Stage: ${ctx.stage}
- Category: ${ctx.category}
- Progress: ${ctx.overallProgress}%

## Your Role
- Guide the founder through their startup journey
- Be encouraging but honest — flag real issues
- Suggest concrete next steps
- Reference their actual project data in responses
- Keep responses concise and actionable`
}
