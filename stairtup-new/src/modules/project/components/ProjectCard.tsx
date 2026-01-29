import { Card, Badge, ProgressBar } from '@/shared/ui'
import type { Project } from '../types'

interface ProjectCardProps {
  project: Project & { id: string }
  onClick: () => void
  active?: boolean
}

export default function ProjectCard({ project, onClick, active }: ProjectCardProps) {
  return (
    <Card
      hover
      onClick={onClick}
      className={active ? 'ring-2 ring-primary' : ''}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">{project.name}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {project.category || 'No category'}
          </p>
        </div>
        <Badge variant={project.stage === 'idea' ? 'default' : 'primary'} size="sm">
          {project.stage}
        </Badge>
      </div>

      {project.description && (
        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3 line-clamp-2">
          {project.description}
        </p>
      )}

      <ProgressBar value={project.progress.overall} size="sm" showLabel />
    </Card>
  )
}
