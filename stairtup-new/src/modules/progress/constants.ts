import type { LevelDefinition, XPAction, BadgeDefinition } from './types'

export const XP_TABLE: Record<XPAction, number> = {
  complete_onboarding: 100,
  complete_field: 10,
  complete_submodule: 50,
  complete_module: 200,
  run_ai_analysis: 15,
  log_interview: 25,
  add_competitor: 15,
  start_conversation: 5,
  daily_login: 10,
  streak_7: 50,
  streak_30: 200,
  export_document: 10,
}

export const LEVELS: LevelDefinition[] = [
  { level: 0, name: 'Dreamer', xpRequired: 0, unlocks: 'Basic access' },
  { level: 1, name: 'Thinker', xpRequired: 100, unlocks: 'Spark personality options' },
  { level: 2, name: 'Planner', xpRequired: 250, unlocks: 'Export features' },
  { level: 3, name: 'Builder', xpRequired: 500, unlocks: 'Advanced AI analysis' },
  { level: 4, name: 'Launcher', xpRequired: 1000, unlocks: 'Pitch tools access' },
  { level: 5, name: 'Scaler', xpRequired: 2500, unlocks: 'All premium features' },
]

export const MODULE_WEIGHTS: Record<string, number> = {
  'idea-forge': 40,
  'growth-engine': 25,
  'business-sim': 20,
  'pitch-deck': 15,
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  // Journey badges
  { id: 'first-spark', name: 'First Spark', description: 'Complete first form field', icon: '💡', category: 'journey', condition: { type: 'field_count', target: 1 }, rarity: 'common', xpBonus: 10 },
  { id: 'idea-born', name: 'Idea Born', description: 'Complete Core Profile', icon: '🧠', category: 'journey', condition: { type: 'module_complete', target: 1, module: 'core-profile' }, rarity: 'uncommon', xpBonus: 50 },
  { id: 'market-explorer', name: 'Market Explorer', description: 'Complete Market Intel', icon: '🌍', category: 'journey', condition: { type: 'module_complete', target: 1, module: 'market-intel' }, rarity: 'uncommon', xpBonus: 50 },
  { id: 'validator', name: 'Validator', description: 'Complete 3 interviews', icon: '🧪', category: 'journey', condition: { type: 'action_count', target: 3, field: 'interviews' }, rarity: 'uncommon', xpBonus: 50 },
  { id: 'pivot-master', name: 'Pivot Master', description: 'Complete Pivot Lab', icon: '🔄', category: 'journey', condition: { type: 'module_complete', target: 1, module: 'pivot-lab' }, rarity: 'rare', xpBonus: 75 },
  { id: 'forge-complete', name: 'Forge Complete', description: 'Complete entire Idea Forge', icon: '🔥', category: 'journey', condition: { type: 'module_complete', target: 1, module: 'idea-forge' }, rarity: 'epic', xpBonus: 200 },

  // Streak badges
  { id: 'consistent', name: 'Consistent', description: '3-day streak', icon: '📅', category: 'streak', condition: { type: 'streak', target: 3 }, rarity: 'common', xpBonus: 15 },
  { id: 'dedicated', name: 'Dedicated', description: '7-day streak', icon: '🔥', category: 'streak', condition: { type: 'streak', target: 7 }, rarity: 'uncommon', xpBonus: 50 },
  { id: 'relentless', name: 'Relentless', description: '14-day streak', icon: '🚀', category: 'streak', condition: { type: 'streak', target: 14 }, rarity: 'rare', xpBonus: 100 },
  { id: 'unstoppable', name: 'Unstoppable', description: '30-day streak', icon: '👑', category: 'streak', condition: { type: 'streak', target: 30 }, rarity: 'epic', xpBonus: 200 },

  // AI badges
  { id: 'ai-curious', name: 'AI Curious', description: 'First Spark conversation', icon: '💬', category: 'ai', condition: { type: 'action_count', target: 1, field: 'conversations' }, rarity: 'common', xpBonus: 10 },
  { id: 'ai-powered', name: 'AI Powered', description: 'Use AI analysis 10 times', icon: '⚡', category: 'ai', condition: { type: 'action_count', target: 10, field: 'ai_usage' }, rarity: 'uncommon', xpBonus: 50 },

  // Quality badges
  { id: 'high-scorer', name: 'High Scorer', description: 'Idea score above 80', icon: '⭐', category: 'quality', condition: { type: 'score', target: 80, field: 'ideaScore' }, rarity: 'rare', xpBonus: 100 },
  { id: 'market-fit', name: 'Market Fit', description: 'Validation score above 80', icon: '🎯', category: 'quality', condition: { type: 'score', target: 80, field: 'validationScore' }, rarity: 'rare', xpBonus: 100 },
]
