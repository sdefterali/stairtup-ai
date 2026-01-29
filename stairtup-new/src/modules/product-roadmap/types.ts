/**
 * Product Roadmap Module Types
 * RICE Prioritization, Feature Backlog, Roadmap Timeline, User Story Mapping
 */

// ===========================
// RICE Prioritization
// ===========================

export interface RICEScore {
  reach: number // Number of users/customers affected per time period (e.g., per quarter)
  impact: number // 0.25 (minimal), 0.5 (low), 1 (medium), 2 (high), 3 (massive)
  confidence: number // Percentage: 50% (low), 80% (medium), 100% (high)
  effort: number // Person-months required
  score: number // Calculated: (Reach × Impact × Confidence) / Effort
}

// ===========================
// Feature
// ===========================

export type FeatureStatus = 'backlog' | 'planned' | 'in-progress' | 'completed' | 'archived'
export type FeaturePriority = 'critical' | 'high' | 'medium' | 'low'
export type FeatureCategory = 'core' | 'growth' | 'monetization' | 'retention' | 'delight' | 'technical' | 'compliance'

export interface Feature {
  id: string
  title: string
  description: string
  category: FeatureCategory
  status: FeatureStatus
  priority: FeaturePriority
  rice: RICEScore
  dependencies: string[] // Feature IDs that must be completed first
  blockedBy: string[] // Feature IDs blocking this feature
  tags: string[]
  assignee?: string
  startDate?: string // ISO date
  targetDate?: string // ISO date
  completedDate?: string // ISO date
  userStories: string[] // User story IDs
  estimatedHours?: number
  actualHours?: number
  notes?: string
  attachments?: string[] // URLs or file references
  createdAt: string
  updatedAt: string
}

// ===========================
// User Story Mapping
// ===========================

export type StoryPriority = 'must-have' | 'should-have' | 'nice-to-have'

export interface UserStory {
  id: string
  featureId: string // Parent feature
  userType: string // e.g., "Founder", "Team Member", "Admin"
  action: string // e.g., "create a project"
  benefit: string // e.g., "organize startup ideas"
  acceptanceCriteria: string[]
  priority: StoryPriority
  storyPoints?: number // Fibonacci: 1, 2, 3, 5, 8, 13, 21
  epic?: string // High-level grouping
  sprintId?: string
  status: 'draft' | 'ready' | 'in-progress' | 'done'
  createdAt: string
  updatedAt: string
}

export interface Epic {
  id: string
  name: string
  description: string
  color: string
  stories: string[] // User story IDs
  features: string[] // Feature IDs
}

// ===========================
// Roadmap Timeline
// ===========================

export type TimeframeType = 'quarter' | 'month' | 'week' | 'sprint'

export interface Timeframe {
  id: string
  type: TimeframeType
  label: string // e.g., "Q1 2026", "January 2026", "Sprint 12"
  startDate: string
  endDate: string
  features: string[] // Feature IDs
  goals?: string[] // High-level goals for this timeframe
}

export interface Milestone {
  id: string
  title: string
  description: string
  targetDate: string
  features: string[] // Feature IDs required for milestone
  status: 'upcoming' | 'at-risk' | 'completed'
  createdAt: string
}

// ===========================
// Product Roadmap Data
// ===========================

export interface ProductRoadmapData {
  features: Record<string, Feature>
  userStories: Record<string, UserStory>
  epics: Record<string, Epic>
  timeframes: Record<string, Timeframe>
  milestones: Record<string, Milestone>
  settings: RoadmapSettings
}

export interface RoadmapSettings {
  defaultTimeframeType: TimeframeType
  defaultRICEWeights?: {
    reach: number
    impact: number
    confidence: number
    effort: number
  }
  sprintDurationWeeks: number
  workingHoursPerDay: number
}

// ===========================
// AI Function Types
// ===========================

export interface FeatureSuggestionRequest {
  projectDescription: string
  existingFeatures: string[]
  category?: FeatureCategory
  count: number
}

export interface FeatureSuggestion {
  title: string
  description: string
  category: FeatureCategory
  estimatedReach: number
  estimatedImpact: number
  estimatedEffort: number
  rationale: string
}

export interface RICEEstimationRequest {
  featureTitle: string
  featureDescription: string
  projectContext: string
  userBase?: number
}

export interface RICEEstimation {
  reach: number
  impact: number
  confidence: number
  effort: number
  reasoning: string
}

export interface UserStoryRequest {
  featureTitle: string
  featureDescription: string
  userTypes: string[]
}

export interface UserStoryGeneration {
  userType: string
  action: string
  benefit: string
  acceptanceCriteria: string[]
  priority: StoryPriority
  storyPoints: number
}

export interface DependencyDetectionRequest {
  features: Array<{
    id: string
    title: string
    description: string
  }>
}

export interface DependencyDetection {
  featureId: string
  dependencies: Array<{
    dependsOn: string
    reason: string
    type: 'hard' | 'soft' // hard = must complete first, soft = recommended order
  }>
}

export interface RoadmapOptimizationRequest {
  features: Feature[]
  teamCapacity: number // Hours per week
  timeframeWeeks: number
  priorities: FeaturePriority[]
}

export interface RoadmapOptimization {
  timeframes: Array<{
    label: string
    features: string[]
    totalEffort: number
    rationale: string
  }>
  warnings: string[]
  suggestions: string[]
}
