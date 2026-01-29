// Growth Engine Module Types

export interface Channel {
  id: string
  name: string
  type: ChannelType
  status: 'active' | 'planned' | 'paused' | 'archived'
  priority: number
  metrics: {
    cpa: number // Cost Per Acquisition
    ltv: number // Lifetime Value
    roi: number // Return on Investment
    conversions: number
    spend: number
  }
  scores: {
    impact: number // 1-10
    effort: number // 1-10
    scalability: number // 1-10
    difficulty: number // 1-10
    competition: number // 1-10
  }
  notes: string
  startDate?: Date
  budget?: number
}

export type ChannelType =
  | 'organic_search'
  | 'paid_search'
  | 'social_organic'
  | 'social_paid'
  | 'content_marketing'
  | 'email_marketing'
  | 'referral'
  | 'partnerships'
  | 'pr_media'
  | 'events'
  | 'direct_sales'

export interface ContentItem {
  id: string
  title: string
  type: ContentType
  platform: Platform[]
  scheduledDate: Date | null
  publishedDate: Date | null
  status: 'draft' | 'review' | 'scheduled' | 'published'
  content: string
  keywords: string[]
  seoOptimized: boolean
  aiGenerated: boolean
  author: string
  tags: string[]
  targetURL?: string
  notes?: string
}

export type ContentType = 'blog' | 'social' | 'email' | 'video' | 'podcast' | 'infographic' | 'case_study'
export type Platform = 'website' | 'twitter' | 'linkedin' | 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'reddit'

export interface SEOKeyword {
  id: string
  keyword: string
  volume: number // Monthly search volume
  difficulty: number // 0-100
  priority: number // 1-5 stars
  targetURL: string
  currentRank?: number
  intent: 'informational' | 'navigational' | 'commercial' | 'transactional'
  status: 'tracking' | 'targeting' | 'ranking'
  notes?: string
}

export interface SocialPost {
  id: string
  platform: Platform
  content: string
  media: string[] // URLs
  scheduledDate: Date | null
  publishedDate: Date | null
  status: 'draft' | 'scheduled' | 'published' | 'failed'
  hashtags: string[]
  mentions: string[]
  link?: string
  aiGenerated: boolean
  performance?: {
    impressions: number
    engagements: number
    clicks: number
    shares: number
  }
}

export interface MarketingAnalytics {
  traffic: {
    total: number
    organic: number
    paid: number
    social: number
    direct: number
    referral: number
    email: number
  }
  conversions: {
    total: number
    rate: number
    byChannel: Record<string, number>
  }
  costs: {
    total: number
    byChannel: Record<string, number>
  }
  roi: {
    overall: number
    byChannel: Record<string, number>
  }
  period: {
    start: Date
    end: Date
  }
}

export interface GrowthEngineData {
  channels: Record<string, Channel>
  contentCalendar: ContentItem[]
  seoKeywords: SEOKeyword[]
  socialPosts: SocialPost[]
  analytics: MarketingAnalytics
  settings: {
    enabledChannels: ChannelType[]
    primaryGoal: 'awareness' | 'leads' | 'sales'
    monthlyBudget: number
    targetCPA: number
    trackingEnabled: boolean
  }
  progress: {
    overall: number // 0-100
    channelsSetup: number
    contentCreated: number
    seoOptimized: number
    socialActive: number
    analyticsConnected: number
  }
}

// AI Request/Response Types
export interface ContentIdeaRequest {
  audience: string
  industry: string
  painPoints: string[]
  contentType: ContentType
  count: number
}

export interface ContentIdea {
  title: string
  description: string
  keywords: string[]
  difficulty: 'easy' | 'medium' | 'hard'
  estimatedTime: string
}

export interface KeywordResearchRequest {
  topic: string
  industry: string
  intent?: string[]
  count: number
}

export interface SocialPostRequest {
  platform: Platform
  topic: string
  tone: 'professional' | 'casual' | 'friendly' | 'formal'
  includeHashtags: boolean
  includeEmojis: boolean
}

export interface GrowthInsight {
  type: 'opportunity' | 'warning' | 'achievement'
  title: string
  description: string
  impact: 'high' | 'medium' | 'low'
  effort: 'high' | 'medium' | 'low'
  actionable: string
  estimatedROI?: string
}
