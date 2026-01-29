import { useEffect, useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { getIdeaForgeData } from '../api'
import { analyze } from '@/core/ai-engine/engine'
import { toast, Button } from '@/shared/ui'
import type { MarketIntelData } from '../types'
import { setDocument } from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import MarketSizer from './MarketSizer'
import CompetitorList from './CompetitorList'
import TrendsView from './TrendsView'

const INITIAL: MarketIntelData = {
  tam: null,
  sam: null,
  som: null,
  competitors: [],
  trends: [],
  status: 'not-started',
}

export default function MarketIntelPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [data, setData] = useState<MarketIntelData>(INITIAL)
  const [coreProfileSummary, setCoreProfileSummary] = useState('')
  const [isEstimating, setIsEstimating] = useState(false)
  const [isResearching, setIsResearching] = useState(false)
  const [isDiscovering, setIsDiscovering] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!activeProject) return
    async function load() {
      const moduleData = await getIdeaForgeData(activeProject!.id)
      if (moduleData?.marketIntel) {
        setData({ ...INITIAL, ...moduleData.marketIntel })
      }
      if (moduleData?.coreProfile) {
        const cp = moduleData.coreProfile
        setCoreProfileSummary(`${cp.problem}\n${cp.solution}\n${cp.targetAudience}\n${cp.category}`)
      }
    }
    load()
  }, [activeProject])

  function updateField(field: 'tam' | 'sam' | 'som', value: number | null) {
    setData((d) => ({ ...d, [field]: value, status: 'in-progress' }))
  }

  async function aiEstimateMarket() {
    if (!activeProject) return
    setIsEstimating(true)
    try {
      const res = await analyze(activeProject.id, 'idea-forge',
        `Based on this startup idea, estimate TAM, SAM, and SOM in USD. Return JSON: {"tam": number, "sam": number, "som": number}\n\n${coreProfileSummary}`,
        { responseFormat: 'json' },
      )
      const parsed = JSON.parse(res.content)
      setData((d) => ({ ...d, tam: parsed.tam, sam: parsed.sam, som: parsed.som, status: 'in-progress' }))
      toast.success('Market size estimated!')
    } catch {
      toast.error('Could not estimate market size.')
    } finally {
      setIsEstimating(false)
    }
  }

  async function aiResearchCompetitors() {
    if (!activeProject) return
    setIsResearching(true)
    try {
      const res = await analyze(activeProject.id, 'idea-forge',
        `Identify 3-5 key competitors for this startup. Return JSON array: [{"name": "...", "strength": "...", "weakness": "..."}]\n\n${coreProfileSummary}`,
        { responseFormat: 'json' },
      )
      const parsed = JSON.parse(res.content)
      if (Array.isArray(parsed)) {
        setData((d) => ({ ...d, competitors: parsed, status: 'in-progress' }))
        toast.success('Competitors identified!')
      }
    } catch {
      toast.error('Could not research competitors.')
    } finally {
      setIsResearching(false)
    }
  }

  async function aiDiscoverTrends() {
    if (!activeProject) return
    setIsDiscovering(true)
    try {
      const res = await analyze(activeProject.id, 'idea-forge',
        `Identify 4-6 key market trends relevant to this startup. Return JSON array of strings: ["trend 1", "trend 2", ...]\n\n${coreProfileSummary}`,
        { responseFormat: 'json' },
      )
      const parsed = JSON.parse(res.content)
      if (Array.isArray(parsed)) {
        setData((d) => ({ ...d, trends: parsed, status: 'in-progress' }))
        toast.success('Trends discovered!')
      }
    } catch {
      toast.error('Could not discover trends.')
    } finally {
      setIsDiscovering(false)
    }
  }

  async function save() {
    if (!activeProject) return
    setSaving(true)
    try {
      await setDocument(`projects/${activeProject.id}/modules`, 'idea-forge', {
        marketIntel: { ...data, status: 'in-progress' },
        updatedAt: serverTimestamp(),
      })
      toast.success('Market intel saved!')
    } catch {
      toast.error('Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Market Intel</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Understand your market size, competitors, and trends.
          </p>
        </div>
        <Button onClick={save} loading={saving}>
          Save
        </Button>
      </div>

      <MarketSizer
        tam={data.tam}
        sam={data.sam}
        som={data.som}
        onChange={updateField}
        onAIEstimate={aiEstimateMarket}
        isEstimating={isEstimating}
      />

      <CompetitorList
        competitors={data.competitors}
        onChange={(competitors) => setData((d) => ({ ...d, competitors, status: 'in-progress' }))}
        onAIResearch={aiResearchCompetitors}
        isResearching={isResearching}
      />

      <TrendsView
        trends={data.trends}
        onChange={(trends) => setData((d) => ({ ...d, trends, status: 'in-progress' }))}
        onAIDiscover={aiDiscoverTrends}
        isDiscovering={isDiscovering}
      />
    </div>
  )
}
