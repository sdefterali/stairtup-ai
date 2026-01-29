export interface BadgeDefinition {
  id: string
  name: string
  description: string
  icon: string
  category: 'journey' | 'streak' | 'ai' | 'quality'
  condition: {
    type: 'field_count' | 'module_complete' | 'streak' | 'score' | 'action_count'
    target: number
    field?: string
    module?: string
  }
  rarity: 'common' | 'uncommon' | 'rare' | 'epic'
  xpBonus: number
}

export interface LevelDefinition {
  level: number
  name: string
  xpRequired: number
  unlocks: string
}

export type XPAction =
  | 'complete_onboarding'
  | 'complete_field'
  | 'complete_submodule'
  | 'complete_module'
  | 'run_ai_analysis'
  | 'log_interview'
  | 'add_competitor'
  | 'start_conversation'
  | 'daily_login'
  | 'streak_7'
  | 'streak_30'
  | 'export_document'
