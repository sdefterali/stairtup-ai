import { getDocument, setDocument } from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { analyze } from '@/core/ai-engine/engine'
import type { IdeaForgeModuleData, CoreProfileData, IdeaAnalysis } from './types'
import type { FastInsight } from '@/modules/onboarding/api'

export async function getIdeaForgeData(projectId: string): Promise<IdeaForgeModuleData | null> {
  return getDocument<IdeaForgeModuleData>(`projects/${projectId}/modules`, 'idea-forge')
}

export async function saveCoreProfile(
  projectId: string,
  data: CoreProfileData,
): Promise<void> {
  await setDocument(`projects/${projectId}/modules`, 'idea-forge', {
    coreProfile: data,
    updatedAt: serverTimestamp(),
  })
}

export async function runDeepAnalysis(
  projectId: string,
  coreProfile: CoreProfileData,
): Promise<IdeaAnalysis> {
  const prompt = `Analyze this startup idea and return a JSON response:

Problem: ${coreProfile.problem}
Solution: ${coreProfile.solution}
Target Audience: ${coreProfile.targetAudience}
Value Proposition: ${coreProfile.valueProp}
Category: ${coreProfile.category}

Return JSON with this exact structure:
{
  "overallScore": <0-100>,
  "scores": {
    "problemClarity": <0-100>,
    "solutionViability": <0-100>,
    "marketPotential": <0-100>,
    "uniqueValue": <0-100>,
    "feasibility": <0-100>
  },
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "suggestions": ["<suggestion 1>", "<suggestion 2>", "<suggestion 3>"]
}`

  const response = await analyze(projectId, 'idea-forge', prompt, {
    responseFormat: 'json',
    maxTokens: 1000,
  })

  try {
    const analysis = JSON.parse(response.content)

    // Save deep analysis to Firestore
    await setDocument(
      `projects/${projectId}/modules`,
      'idea-forge',
      {
        coreProfile: {
          ...coreProfile,
          analysis,
          ideaScore: analysis.overallScore,
        },
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    )

    return analysis
  } catch {
    // If AI returns non-JSON, create a structured response
    return {
      overallScore: 50,
      scores: {
        problemClarity: 50,
        solutionViability: 50,
        marketPotential: 50,
        uniqueValue: 50,
        feasibility: 50,
      },
      strengths: ['Idea submitted successfully'],
      weaknesses: ['Analysis pending — AI response could not be parsed'],
      suggestions: ['Try running the analysis again'],
    }
  }
}

export async function getFastInsight(projectId: string): Promise<FastInsight | null> {
  const data = await getIdeaForgeData(projectId)
  return data?.fastInsight || null
}

// Legacy export for backward compatibility
export const analyzeIdea = runDeepAnalysis
