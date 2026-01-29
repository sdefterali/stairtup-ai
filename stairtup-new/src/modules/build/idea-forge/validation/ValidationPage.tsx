import { useEffect, useState } from 'react'
import { useProjectStore } from '@/core/store/projectStore'
import { getIdeaForgeData } from '../api'
import { generate } from '@/core/ai-engine/engine'
import { setDocument } from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import { toast, Button } from '@/shared/ui'
import type { ValidationData, InterviewNote } from '../types'
import InterviewKit from './InterviewKit'
import InterviewLog from './InterviewLog'
import ValidationScore from './ValidationScore'

const INITIAL: ValidationData = {
  interviews: [],
  surveyResponses: 0,
  validationScore: 0,
  status: 'not-started',
}

export default function ValidationPage() {
  const activeProject = useProjectStore((s) => s.activeProject)
  const [data, setData] = useState<ValidationData>(INITIAL)
  const [coreProfileSummary, setCoreProfileSummary] = useState('')
  const [interviewScript, setInterviewScript] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!activeProject) return
    async function load() {
      const moduleData = await getIdeaForgeData(activeProject!.id)
      if (moduleData?.validation) {
        setData({ ...INITIAL, ...moduleData.validation })
      }
      if (moduleData?.coreProfile) {
        const cp = moduleData.coreProfile
        setCoreProfileSummary(`Problem: ${cp.problem}\nSolution: ${cp.solution}\nAudience: ${cp.targetAudience}`)
      }
    }
    load()
  }, [activeProject])

  async function generateScript() {
    if (!activeProject) return
    setIsGenerating(true)
    try {
      const res = await generate(
        activeProject.id,
        'idea-forge',
        `Generate a customer interview script for this startup. Include 8-10 open-ended questions that validate the problem and solution. Format as numbered list.\n\n${coreProfileSummary}`,
        undefined,
        'validation', // subModule identifier
      )
      setInterviewScript(res.content)
      toast.success('Interview script generated!')
    } catch {
      toast.error('Could not generate script.')
    } finally {
      setIsGenerating(false)
    }
  }

  function addInterview(note: InterviewNote) {
    setData((d) => ({
      ...d,
      interviews: [...d.interviews, note],
      status: 'in-progress',
      validationScore: Math.min(100, Math.round(((d.interviews.length + 1) / 5) * 100)),
    }))
  }

  async function save() {
    if (!activeProject) return
    setSaving(true)
    try {
      await setDocument(`projects/${activeProject.id}/modules`, 'idea-forge', {
        validation: data,
        updatedAt: serverTimestamp(),
      })
      toast.success('Validation data saved!')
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
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">Validation</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Validate your idea through customer interviews and research.
          </p>
        </div>
        <Button onClick={save} loading={saving}>Save</Button>
      </div>

      <ValidationScore score={data.validationScore} interviewCount={data.interviews.length} />

      <InterviewKit
        script={interviewScript}
        onGenerate={generateScript}
        isGenerating={isGenerating}
      />

      <InterviewLog
        interviews={data.interviews}
        onAdd={addInterview}
      />
    </div>
  )
}
