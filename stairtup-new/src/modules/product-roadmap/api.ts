import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '@/core/firebase/config'
import { generate, analyze } from '@/core/ai-engine/engine'
import type {
  ProductRoadmapData,
  Feature,
  UserStory,
  FeatureSuggestionRequest,
  FeatureSuggestion,
  RICEEstimationRequest,
  RICEEstimation,
  UserStoryRequest,
  UserStoryGeneration,
  DependencyDetectionRequest,
  DependencyDetection,
  RoadmapOptimizationRequest,
  RoadmapOptimization,
} from './types'

const MODULE_ID = 'product-roadmap'

// ===========================
// Firestore Operations
// ===========================

export async function loadProductRoadmap(projectId: string): Promise<ProductRoadmapData | null> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    const docSnap = await getDoc(docRef)

    if (docSnap.exists()) {
      return docSnap.data() as ProductRoadmapData
    }
    return null
  } catch (error) {
    console.error('[loadProductRoadmap] Error:', error)
    throw error
  }
}

export async function saveProductRoadmap(
  projectId: string,
  data: ProductRoadmapData
): Promise<void> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    await setDoc(docRef, data, { merge: true })
  } catch (error) {
    console.error('[saveProductRoadmap] Error:', error)
    throw error
  }
}

export async function saveFeature(projectId: string, feature: Feature): Promise<void> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    const docSnap = await getDoc(docRef)
    const data = docSnap.exists() ? (docSnap.data() as ProductRoadmapData) : { features: {} }

    data.features = { ...data.features, [feature.id]: feature }
    await setDoc(docRef, data, { merge: true })
  } catch (error) {
    console.error('[saveFeature] Error:', error)
    throw error
  }
}

export async function saveUserStory(projectId: string, story: UserStory): Promise<void> {
  try {
    const docRef = doc(db, 'projects', projectId, 'modules', MODULE_ID)
    const docSnap = await getDoc(docRef)
    const data = docSnap.exists() ? (docSnap.data() as ProductRoadmapData) : { userStories: {} }

    data.userStories = { ...data.userStories, [story.id]: story }
    await setDoc(docRef, data, { merge: true })
  } catch (error) {
    console.error('[saveUserStory] Error:', error)
    throw error
  }
}

// ===========================
// AI Functions
// ===========================

/**
 * AI Function 1: Suggest Features
 * Generates feature ideas based on project description and existing features
 */
export async function suggestFeatures(
  projectId: string,
  request: FeatureSuggestionRequest
): Promise<FeatureSuggestion[]> {
  const prompt = `You are a product strategist helping design features for a startup.

Project Description: ${request.projectDescription}

Existing Features: ${request.existingFeatures.join(', ')}

${request.category ? `Focus on "${request.category}" category features.` : ''}

Generate ${request.count} innovative feature ideas that:
1. Complement existing features without duplicating them
2. Address real user needs
3. Are feasible to build
4. Have clear business value

For each feature, provide:
- title: Clear, concise feature name (max 60 chars)
- description: What the feature does and why it matters (2-3 sentences)
- category: One of [core, growth, monetization, retention, delight, technical, compliance]
- estimatedReach: Number of users affected per quarter (integer)
- estimatedImpact: Impact score (0.25, 0.5, 1, 2, or 3)
- estimatedEffort: Effort in person-months (e.g., 0.5, 1, 2)
- rationale: Why this feature is important (1 sentence)

Return ONLY a JSON array of feature suggestions.`

  try {
    const response = await generate(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 2000,
    })

    const suggestions = JSON.parse(response.content)
    return Array.isArray(suggestions) ? suggestions : []
  } catch (error) {
    console.error('[suggestFeatures] Error:', error)
    throw error
  }
}

/**
 * AI Function 2: Estimate RICE Score
 * Analyzes a feature and provides RICE estimates
 */
export async function estimateRICE(
  projectId: string,
  request: RICEEstimationRequest
): Promise<RICEEstimation> {
  const prompt = `You are a product manager estimating the RICE score for a feature.

Feature: ${request.featureTitle}
Description: ${request.featureDescription}
Project Context: ${request.projectContext}
${request.userBase ? `Current User Base: ${request.userBase}` : ''}

Provide a RICE estimation:

REACH: How many users/customers will this impact per quarter?
- Consider total addressable users
- Estimate adoption rate
- Return as integer

IMPACT: How much will this move the needle?
- 0.25 = Minimal impact
- 0.5 = Low impact
- 1 = Medium impact
- 2 = High impact
- 3 = Massive impact

CONFIDENCE: How confident are you in these estimates?
- 50 = Low confidence (many unknowns)
- 80 = Medium confidence (some data)
- 100 = High confidence (strong data)

EFFORT: How many person-months to build?
- Include design, development, testing, deployment
- Consider technical complexity
- Return as decimal (e.g., 0.5, 1, 2, 4)

REASONING: Explain your estimates in 2-3 sentences.

Return ONLY a JSON object with: reach (number), impact (number), confidence (number), effort (number), reasoning (string)`

  try {
    const response = await analyze(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 500,
    })

    return JSON.parse(response.content)
  } catch (error) {
    console.error('[estimateRICE] Error:', error)
    throw error
  }
}

/**
 * AI Function 3: Generate User Stories
 * Converts a feature into user stories with acceptance criteria
 */
export async function generateUserStories(
  projectId: string,
  request: UserStoryRequest
): Promise<UserStoryGeneration[]> {
  const prompt = `You are a product owner writing user stories for a feature.

Feature: ${request.featureTitle}
Description: ${request.featureDescription}
User Types: ${request.userTypes.join(', ')}

Create user stories following the format:
"As a [user type], I want to [action], so that [benefit]"

For each user story, provide:
- userType: One of the provided user types
- action: What the user wants to do
- benefit: Why they want to do it
- acceptanceCriteria: 3-5 testable criteria (array of strings)
- priority: must-have, should-have, or nice-to-have
- storyPoints: Fibonacci estimate (1, 2, 3, 5, 8, 13, 21)

Generate 3-8 user stories covering different aspects of the feature.

Return ONLY a JSON array of user stories.`

  try {
    const response = await generate(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 1500,
    })

    const stories = JSON.parse(response.content)
    return Array.isArray(stories) ? stories : []
  } catch (error) {
    console.error('[generateUserStories] Error:', error)
    throw error
  }
}

/**
 * AI Function 4: Detect Dependencies
 * Analyzes features to identify dependencies and recommended build order
 */
export async function detectDependencies(
  projectId: string,
  request: DependencyDetectionRequest
): Promise<DependencyDetection[]> {
  const prompt = `You are a technical architect analyzing feature dependencies.

Features:
${request.features.map((f) => `- ${f.title}: ${f.description}`).join('\n')}

Analyze each feature and identify:
1. HARD dependencies: Features that MUST be built first (technical requirement)
2. SOFT dependencies: Features recommended to build first (better UX, logical order)

For each feature, return:
- featureId: The feature ID
- dependencies: Array of objects with:
  - dependsOn: ID of the feature this depends on
  - reason: Why this dependency exists (1 sentence)
  - type: "hard" or "soft"

Return ONLY a JSON array of dependency detections. If a feature has no dependencies, include it with an empty dependencies array.`

  try {
    const response = await analyze(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 1500,
    })

    const detections = JSON.parse(response.content)
    return Array.isArray(detections) ? detections : []
  } catch (error) {
    console.error('[detectDependencies] Error:', error)
    throw error
  }
}

/**
 * AI Function 5: Optimize Roadmap
 * Suggests optimal feature sequencing based on RICE, dependencies, and team capacity
 */
export async function optimizeRoadmap(
  projectId: string,
  request: RoadmapOptimizationRequest
): Promise<RoadmapOptimization> {
  const prompt = `You are a product strategist optimizing a product roadmap.

Team Capacity: ${request.teamCapacity} hours/week
Planning Horizon: ${request.timeframeWeeks} weeks
Priority Focus: ${request.priorities.join(', ')}

Features to schedule:
${request.features
  .map(
    (f) =>
      `- ${f.title} (RICE: ${f.rice.score.toFixed(1)}, Effort: ${f.rice.effort}mo, Priority: ${f.priority}, Dependencies: ${f.dependencies.join(', ') || 'none'})`
  )
  .join('\n')}

Create an optimal roadmap that:
1. Respects hard dependencies
2. Prioritizes high RICE scores
3. Balances quick wins with strategic features
4. Stays within team capacity
5. Groups related features in same timeframe

Divide the ${request.timeframeWeeks} weeks into logical timeframes (e.g., Q1, Q2, Sprint 1-4, etc.)

For each timeframe, provide:
- label: Timeframe name (e.g., "Q1 2026", "Sprint 1-2")
- features: Array of feature IDs to build
- totalEffort: Total effort in person-months
- rationale: Why this grouping makes sense (1-2 sentences)

Also provide:
- warnings: Array of concerns (capacity issues, dependencies, risks)
- suggestions: Array of optimization tips

Return ONLY a JSON object with: timeframes (array), warnings (array), suggestions (array)`

  try {
    const response = await analyze(projectId, MODULE_ID, prompt, {
      responseFormat: 'json',
      maxTokens: 2000,
    })

    return JSON.parse(response.content)
  } catch (error) {
    console.error('[optimizeRoadmap] Error:', error)
    throw error
  }
}
