import { getDocument, setDocument } from '@/core/firebase/firestore'
import { generate, analyze } from '@/core/ai-engine/engine'
import type {
  GrowthEngineData,
  Channel,
  ContentItem,
  SEOKeyword,
  SocialPost,
  ContentIdeaRequest,
  ContentIdea,
  KeywordResearchRequest,
  SocialPostRequest,
  GrowthInsight,
} from './types'

// ─── Firestore Operations ───

export async function getGrowthEngineData(projectId: string): Promise<GrowthEngineData | null> {
  try {
    const doc = await getDocument(`projects/${projectId}/modules`, 'growth-engine')
    return doc as GrowthEngineData | null
  } catch (error) {
    console.error('[growth-engine] Failed to get data:', error)
    return null
  }
}

export async function saveGrowthEngineData(
  projectId: string,
  data: Partial<GrowthEngineData>
): Promise<void> {
  try {
    await setDocument(`projects/${projectId}/modules`, 'growth-engine', data, { merge: true })
  } catch (error) {
    console.error('[growth-engine] Failed to save data:', error)
    throw error
  }
}

export async function saveChannel(projectId: string, channel: Channel): Promise<void> {
  try {
    const data = await getGrowthEngineData(projectId)
    const channels = data?.channels || {}
    channels[channel.id] = channel

    await saveGrowthEngineData(projectId, { channels })
  } catch (error) {
    console.error('[growth-engine] Failed to save channel:', error)
    throw error
  }
}

export async function saveContent(projectId: string, content: ContentItem): Promise<void> {
  try {
    const data = await getGrowthEngineData(projectId)
    const contentCalendar = data?.contentCalendar || []

    const existingIndex = contentCalendar.findIndex((c) => c.id === content.id)
    if (existingIndex >= 0) {
      contentCalendar[existingIndex] = content
    } else {
      contentCalendar.push(content)
    }

    await saveGrowthEngineData(projectId, { contentCalendar })
  } catch (error) {
    console.error('[growth-engine] Failed to save content:', error)
    throw error
  }
}

export async function saveKeyword(projectId: string, keyword: SEOKeyword): Promise<void> {
  try {
    const data = await getGrowthEngineData(projectId)
    const seoKeywords = data?.seoKeywords || []

    const existingIndex = seoKeywords.findIndex((k) => k.id === keyword.id)
    if (existingIndex >= 0) {
      seoKeywords[existingIndex] = keyword
    } else {
      seoKeywords.push(keyword)
    }

    await saveGrowthEngineData(projectId, { seoKeywords })
  } catch (error) {
    console.error('[growth-engine] Failed to save keyword:', error)
    throw error
  }
}

export async function saveSocialPost(projectId: string, post: SocialPost): Promise<void> {
  try {
    const data = await getGrowthEngineData(projectId)
    const socialPosts = data?.socialPosts || []

    const existingIndex = socialPosts.findIndex((p) => p.id === post.id)
    if (existingIndex >= 0) {
      socialPosts[existingIndex] = post
    } else {
      socialPosts.push(post)
    }

    await saveGrowthEngineData(projectId, { socialPosts })
  } catch (error) {
    console.error('[growth-engine] Failed to save social post:', error)
    throw error
  }
}

// ─── AI Functions ───

export async function generateContentIdeas(
  projectId: string,
  request: ContentIdeaRequest
): Promise<ContentIdea[]> {
  const prompt = `You are a content marketing strategist.

Generate ${request.count} ${request.contentType} content ideas for the following:
- Target Audience: ${request.audience}
- Industry: ${request.industry}
- Pain Points: ${request.painPoints.join(', ')}

For each idea, provide:
1. Title (catchy and SEO-friendly)
2. Description (2-3 sentences)
3. Keywords (3-5 relevant keywords)
4. Difficulty (easy/medium/hard based on research needed)
5. Estimated Time (e.g., "2-3 hours")

Return ONLY a JSON array with this structure:
[
  {
    "title": "...",
    "description": "...",
    "keywords": ["...", "..."],
    "difficulty": "medium",
    "estimatedTime": "2 hours"
  }
]`

  try {
    const response = await generate(projectId, 'growth-engine', prompt, {
      responseFormat: 'json',
      maxTokens: 1500,
    })

    const ideas = JSON.parse(response.content) as ContentIdea[]
    return ideas
  } catch (error) {
    console.error('[growth-engine] Failed to generate content ideas:', error)
    throw error
  }
}

export async function optimizeContentForSEO(
  projectId: string,
  content: string,
  targetKeyword: string
): Promise<string> {
  const prompt = `You are an SEO specialist.

Optimize the following content for the target keyword: "${targetKeyword}"

Content:
${content}

Provide:
1. Optimized content with keyword naturally integrated
2. Suggestions for meta title and description
3. Header structure (H1, H2, H3)

Return as JSON:
{
  "optimizedContent": "...",
  "metaTitle": "...",
  "metaDescription": "...",
  "headers": ["H1: ...", "H2: ...", "H2: ..."]
}`

  try {
    const response = await analyze(projectId, 'growth-engine', prompt, {
      responseFormat: 'json',
      maxTokens: 1000,
    })

    const result = JSON.parse(response.content)
    return result.optimizedContent
  } catch (error) {
    console.error('[growth-engine] Failed to optimize content:', error)
    throw error
  }
}

export async function researchKeywords(
  projectId: string,
  request: KeywordResearchRequest
): Promise<SEOKeyword[]> {
  const intentFilter = request.intent?.length
    ? `Focus on ${request.intent.join(' and ')} intent keywords.`
    : ''

  const prompt = `You are an SEO keyword researcher.

Research ${request.count} keywords related to:
- Topic: ${request.topic}
- Industry: ${request.industry}
${intentFilter}

For each keyword, provide:
1. Keyword phrase
2. Estimated monthly search volume (realistic number)
3. Difficulty score (0-100)
4. Search intent (informational, navigational, commercial, transactional)
5. Priority (1-5 stars)

Return ONLY a JSON array:
[
  {
    "keyword": "...",
    "volume": 2400,
    "difficulty": 45,
    "intent": "informational",
    "priority": 4
  }
]`

  try {
    const response = await analyze(projectId, 'growth-engine', prompt, {
      responseFormat: 'json',
      maxTokens: 2000,
    })

    interface KeywordData {
      keyword: string
      volume: number
      difficulty: number
      intent: 'informational' | 'navigational' | 'commercial' | 'transactional'
      priority: number
    }

    const keywordsData = JSON.parse(response.content) as KeywordData[]

    return keywordsData.map((kw, index) => ({
      id: `kw-${Date.now()}-${index}`,
      keyword: kw.keyword,
      volume: kw.volume,
      difficulty: kw.difficulty,
      intent: kw.intent,
      priority: kw.priority,
      targetURL: '',
      status: 'tracking' as const,
    }))
  } catch (error) {
    console.error('[growth-engine] Failed to research keywords:', error)
    throw error
  }
}

export async function generateSocialPost(
  projectId: string,
  request: SocialPostRequest
): Promise<string> {
  const hashtagText = request.includeHashtags ? 'Include 3-5 relevant hashtags.' : 'No hashtags.'
  const emojiText = request.includeEmojis ? 'Use emojis naturally.' : 'No emojis.'

  const platformLimits: Record<string, number> = {
    twitter: 280,
    linkedin: 3000,
    facebook: 400,
    instagram: 2200,
  }

  const charLimit = platformLimits[request.platform] || 500

  const prompt = `You are a social media copywriter.

Write a ${request.platform} post about: ${request.topic}
- Tone: ${request.tone}
- ${hashtagText}
- ${emojiText}
- Max length: ${charLimit} characters

Return ONLY the post text (no explanation, no JSON).`

  try {
    const response = await generate(projectId, 'growth-engine', prompt, {
      maxTokens: 300,
      temperature: 0.8,
    })

    return response.content.trim()
  } catch (error) {
    console.error('[growth-engine] Failed to generate social post:', error)
    throw error
  }
}

interface AnalyticsData {
  traffic: Record<string, number | string>
  conversions: Record<string, number | string>
  costs: Record<string, number | string>
}

export async function analyzeGrowthOpportunities(
  projectId: string,
  analyticsData: AnalyticsData
): Promise<GrowthInsight[]> {
  const prompt = `You are a growth marketing advisor.

Analyze this marketing data and provide 3-5 actionable insights:

Traffic: ${JSON.stringify(analyticsData.traffic)}
Conversions: ${JSON.stringify(analyticsData.conversions)}
Costs: ${JSON.stringify(analyticsData.costs)}

For each insight, provide:
1. Type (opportunity/warning/achievement)
2. Title (short, action-oriented)
3. Description (2-3 sentences)
4. Impact (high/medium/low)
5. Effort (high/medium/low)
6. Actionable recommendation
7. Estimated ROI (optional)

Return ONLY a JSON array:
[
  {
    "type": "opportunity",
    "title": "...",
    "description": "...",
    "impact": "high",
    "effort": "medium",
    "actionable": "...",
    "estimatedROI": "..."
  }
]`

  try {
    const response = await analyze(projectId, 'growth-engine', prompt, {
      responseFormat: 'json',
      maxTokens: 1500,
    })

    return JSON.parse(response.content) as GrowthInsight[]
  } catch (error) {
    console.error('[growth-engine] Failed to analyze growth opportunities:', error)
    throw error
  }
}
