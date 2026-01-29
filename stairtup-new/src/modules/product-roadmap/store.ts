import { create } from 'zustand'
import type {
  ProductRoadmapData,
  Feature,
  UserStory,
  Epic,
  Timeframe,
  Milestone,
  RoadmapSettings,
} from './types'

interface ProductRoadmapState extends ProductRoadmapData {
  // Feature CRUD
  addFeature: (feature: Feature) => void
  updateFeature: (id: string, updates: Partial<Feature>) => void
  deleteFeature: (id: string) => void

  // User Story CRUD
  addUserStory: (story: UserStory) => void
  updateUserStory: (id: string, updates: Partial<UserStory>) => void
  deleteUserStory: (id: string) => void

  // Epic CRUD
  addEpic: (epic: Epic) => void
  updateEpic: (id: string, updates: Partial<Epic>) => void
  deleteEpic: (id: string) => void

  // Timeframe CRUD
  addTimeframe: (timeframe: Timeframe) => void
  updateTimeframe: (id: string, updates: Partial<Timeframe>) => void
  deleteTimeframe: (id: string) => void

  // Milestone CRUD
  addMilestone: (milestone: Milestone) => void
  updateMilestone: (id: string, updates: Partial<Milestone>) => void
  deleteMilestone: (id: string) => void

  // Settings
  updateSettings: (updates: Partial<RoadmapSettings>) => void

  // Bulk operations
  setAllData: (data: ProductRoadmapData) => void
  reset: () => void
}

const DEFAULT_SETTINGS: RoadmapSettings = {
  defaultTimeframeType: 'quarter',
  sprintDurationWeeks: 2,
  workingHoursPerDay: 8,
}

export const useProductRoadmapStore = create<ProductRoadmapState>((set) => ({
  // Initial state
  features: {},
  userStories: {},
  epics: {},
  timeframes: {},
  milestones: {},
  settings: DEFAULT_SETTINGS,

  // Feature CRUD
  addFeature: (feature) =>
    set((state) => ({
      features: { ...state.features, [feature.id]: feature },
    })),

  updateFeature: (id, updates) =>
    set((state) => ({
      features: {
        ...state.features,
        [id]: { ...state.features[id], ...updates, updatedAt: new Date().toISOString() },
      },
    })),

  deleteFeature: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.features
      return { features: rest }
    }),

  // User Story CRUD
  addUserStory: (story) =>
    set((state) => ({
      userStories: { ...state.userStories, [story.id]: story },
    })),

  updateUserStory: (id, updates) =>
    set((state) => ({
      userStories: {
        ...state.userStories,
        [id]: { ...state.userStories[id], ...updates, updatedAt: new Date().toISOString() },
      },
    })),

  deleteUserStory: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.userStories
      return { userStories: rest }
    }),

  // Epic CRUD
  addEpic: (epic) =>
    set((state) => ({
      epics: { ...state.epics, [epic.id]: epic },
    })),

  updateEpic: (id, updates) =>
    set((state) => ({
      epics: {
        ...state.epics,
        [id]: { ...state.epics[id], ...updates },
      },
    })),

  deleteEpic: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.epics
      return { epics: rest }
    }),

  // Timeframe CRUD
  addTimeframe: (timeframe) =>
    set((state) => ({
      timeframes: { ...state.timeframes, [timeframe.id]: timeframe },
    })),

  updateTimeframe: (id, updates) =>
    set((state) => ({
      timeframes: {
        ...state.timeframes,
        [id]: { ...state.timeframes[id], ...updates },
      },
    })),

  deleteTimeframe: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.timeframes
      return { timeframes: rest }
    }),

  // Milestone CRUD
  addMilestone: (milestone) =>
    set((state) => ({
      milestones: { ...state.milestones, [milestone.id]: milestone },
    })),

  updateMilestone: (id, updates) =>
    set((state) => ({
      milestones: {
        ...state.milestones,
        [id]: { ...state.milestones[id], ...updates },
      },
    })),

  deleteMilestone: (id) =>
    set((state) => {
      const { [id]: _, ...rest } = state.milestones
      return { milestones: rest }
    }),

  // Settings
  updateSettings: (updates) =>
    set((state) => ({
      settings: { ...state.settings, ...updates },
    })),

  // Bulk operations
  setAllData: (data) => set(data),

  reset: () =>
    set({
      features: {},
      userStories: {},
      epics: {},
      timeframes: {},
      milestones: {},
      settings: DEFAULT_SETTINGS,
    }),
}))
