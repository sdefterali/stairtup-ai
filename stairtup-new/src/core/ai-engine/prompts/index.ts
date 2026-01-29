import { mentorPrompt } from './mentor'
import { ideaForgePrompt } from './idea-forge'

type PromptFn = (
  ctx: { name: string; description: string; stage: string; category: string; overallProgress: number; moduleProgress: Record<string, number> },
  moduleData?: Record<string, unknown>,
) => string

export const PROMPTS: Record<string, PromptFn> = {
  mentor: mentorPrompt,
  'idea-forge': ideaForgePrompt,
}
