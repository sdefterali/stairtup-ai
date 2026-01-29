import { create } from 'zustand'
import type {
  Channel,
  ContentItem,
  SEOKeyword,
  SocialPost,
  MarketingAnalytics,
  GrowthEngineData,
} from './types'

interface GrowthEngineState extends GrowthEngineData {
  isLoading: boolean
  error: string | null

  // Actions
  setData: (data: Partial<GrowthEngineData>) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void

  // Channels
  addChannel: (channel: Channel) => void
  updateChannel: (id: string, updates: Partial<Channel>) => void
  removeChannel: (id: string) => void

  // Content
  addContent: (content: ContentItem) => void
  updateContent: (id: string, updates: Partial<ContentItem>) => void
  removeContent: (id: string) => void

  // SEO
  addKeyword: (keyword: SEOKeyword) => void
  updateKeyword: (id: string, updates: Partial<SEOKeyword>) => void
  removeKeyword: (id: string) => void

  // Social
  addSocialPost: (post: SocialPost) => void
  updateSocialPost: (id: string, updates: Partial<SocialPost>) => void
  removeSocialPost: (id: string) => void

  // Analytics
  updateAnalytics: (analytics: Partial<MarketingAnalytics>) => void

  // Reset
  reset: () => void
}

const initialState: Omit<GrowthEngineState, keyof GrowthEngineActions> = {
  channels: {},
  contentCalendar: [],
  seoKeywords: [],
  socialPosts: [],
  analytics: {
    traffic: {
      total: 0,
      organic: 0,
      paid: 0,
      social: 0,
      direct: 0,
      referral: 0,
      email: 0,
    },
    conversions: {
      total: 0,
      rate: 0,
      byChannel: {},
    },
    costs: {
      total: 0,
      byChannel: {},
    },
    roi: {
      overall: 0,
      byChannel: {},
    },
    period: {
      start: new Date(),
      end: new Date(),
    },
  },
  settings: {
    enabledChannels: [],
    primaryGoal: 'leads',
    monthlyBudget: 0,
    targetCPA: 0,
    trackingEnabled: false,
  },
  progress: {
    overall: 0,
    channelsSetup: 0,
    contentCreated: 0,
    seoOptimized: 0,
    socialActive: 0,
    analyticsConnected: 0,
  },
  isLoading: false,
  error: null,
}

type GrowthEngineActions = Pick<
  GrowthEngineState,
  | 'setData'
  | 'setLoading'
  | 'setError'
  | 'addChannel'
  | 'updateChannel'
  | 'removeChannel'
  | 'addContent'
  | 'updateContent'
  | 'removeContent'
  | 'addKeyword'
  | 'updateKeyword'
  | 'removeKeyword'
  | 'addSocialPost'
  | 'updateSocialPost'
  | 'removeSocialPost'
  | 'updateAnalytics'
  | 'reset'
>

export const useGrowthEngineStore = create<GrowthEngineState>((set) => ({
  ...initialState,

  setData: (data) =>
    set((state) => ({
      ...state,
      ...data,
    })),

  setLoading: (loading) => set({ isLoading: loading }),

  setError: (error) => set({ error }),

  // Channels
  addChannel: (channel) =>
    set((state) => ({
      channels: {
        ...state.channels,
        [channel.id]: channel,
      },
    })),

  updateChannel: (id, updates) =>
    set((state) => ({
      channels: {
        ...state.channels,
        [id]: {
          ...state.channels[id],
          ...updates,
        },
      },
    })),

  removeChannel: (id) =>
    set((state) => {
      const newChannels = { ...state.channels }
      delete newChannels[id]
      return { channels: newChannels }
    }),

  // Content
  addContent: (content) =>
    set((state) => ({
      contentCalendar: [...state.contentCalendar, content],
    })),

  updateContent: (id, updates) =>
    set((state) => ({
      contentCalendar: state.contentCalendar.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    })),

  removeContent: (id) =>
    set((state) => ({
      contentCalendar: state.contentCalendar.filter((item) => item.id !== id),
    })),

  // SEO
  addKeyword: (keyword) =>
    set((state) => ({
      seoKeywords: [...state.seoKeywords, keyword],
    })),

  updateKeyword: (id, updates) =>
    set((state) => ({
      seoKeywords: state.seoKeywords.map((kw) =>
        kw.id === id ? { ...kw, ...updates } : kw
      ),
    })),

  removeKeyword: (id) =>
    set((state) => ({
      seoKeywords: state.seoKeywords.filter((kw) => kw.id !== id),
    })),

  // Social
  addSocialPost: (post) =>
    set((state) => ({
      socialPosts: [...state.socialPosts, post],
    })),

  updateSocialPost: (id, updates) =>
    set((state) => ({
      socialPosts: state.socialPosts.map((post) =>
        post.id === id ? { ...post, ...updates } : post
      ),
    })),

  removeSocialPost: (id) =>
    set((state) => ({
      socialPosts: state.socialPosts.filter((post) => post.id !== id),
    })),

  // Analytics
  updateAnalytics: (analytics) =>
    set((state) => ({
      analytics: {
        ...state.analytics,
        ...analytics,
      },
    })),

  // Reset
  reset: () => set(initialState),
}))
