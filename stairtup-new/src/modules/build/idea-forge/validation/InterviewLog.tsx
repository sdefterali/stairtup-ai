import { useState } from 'react'
import { Card, Button, Input, TextArea } from '@/shared/ui'
import type { InterviewNote } from '../types'

interface Props {
  interviews: InterviewNote[]
  onAdd: (note: InterviewNote) => void
}

export default function InterviewLog({ interviews, onAdd }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [personName, setPersonName] = useState('')
  const [notes, setNotes] = useState('')
  const [insights, setInsights] = useState('')

  function handleAdd() {
    if (!personName.trim() || !notes.trim()) return
    onAdd({
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      personName: personName.trim(),
      notes: notes.trim(),
      keyInsights: insights
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
    })
    setPersonName('')
    setNotes('')
    setInsights('')
    setShowForm(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          Interview Log ({interviews.length})
        </h3>
        <Button variant="ghost" size="sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Log Interview'}
        </Button>
      </div>

      {showForm && (
        <Card padding="md" className="mb-4 space-y-3">
          <Input
            label="Person Name"
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            placeholder="Interviewee name"
          />
          <TextArea
            label="Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="What did you learn from this conversation?"
            rows={4}
          />
          <TextArea
            label="Key Insights (one per line)"
            value={insights}
            onChange={(e) => setInsights(e.target.value)}
            placeholder="Problem is real and urgent&#10;Willing to pay $X/month&#10;Current solution is too complex"
            rows={3}
          />
          <Button onClick={handleAdd} disabled={!personName.trim() || !notes.trim()}>
            Add Interview
          </Button>
        </Card>
      )}

      {interviews.length === 0 && !showForm ? (
        <Card padding="md" className="text-center">
          <p className="text-sm text-gray-400 dark:text-gray-500 py-4">
            No interviews logged yet. Talk to potential customers!
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {interviews.map((interview) => (
            <Card key={interview.id} padding="md">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {interview.personName}
                </span>
                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                  {interview.date}
                </span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">{interview.notes}</p>
              {interview.keyInsights.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {interview.keyInsights.map((insight, i) => (
                    <span
                      key={i}
                      className="inline-block text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full"
                    >
                      {insight}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
