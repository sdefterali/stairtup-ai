import {
  setDocument,
  updateDocument,
  deleteDocument,
  queryCollection,
  getDocument,
  where,
  orderBy,
} from '@/core/firebase/firestore'
import { serverTimestamp } from 'firebase/firestore'
import type { Project, ProjectFormData } from './types'

export async function createProject(userId: string, data: ProjectFormData): Promise<string> {
  const id = crypto.randomUUID()
  const project: Omit<Project, 'createdAt' | 'updatedAt'> & {
    createdAt: ReturnType<typeof serverTimestamp>
    updatedAt: ReturnType<typeof serverTimestamp>
  } = {
    userId,
    members: [],
    name: data.name,
    description: data.description,
    stage: data.stage,
    category: data.category,
    logoURL: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    progress: { overall: 0, modules: {} },
    rewards: {
      totalXP: 0,
      level: 0,
      levelName: 'Dreamer',
      badges: [],
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: '',
    },
    activeModules: ['dashboard', 'idea-forge', 'mentor'],
    settings: {
      currency: 'USD',
      industry: data.category,
      targetRegion: '',
    },
  }
  await setDocument('projects', id, project)
  return id
}

export async function getUserProjects(userId: string) {
  console.log('[getUserProjects] Querying for userId:', userId)

  try {
    const results = await queryCollection<Project>(
      'projects',
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    )

    console.log('[getUserProjects] Query results:', results.length, results)
    return results
  } catch (error) {
    console.error('[getUserProjects] Query error:', error)
    return []
  }
}

export async function getProject(projectId: string) {
  return getDocument<Project>('projects', projectId)
}

export async function updateProject(projectId: string, data: Partial<ProjectFormData>) {
  return updateDocument('projects', projectId, data)
}

export async function deleteProject(projectId: string) {
  return deleteDocument('projects', projectId)
}
