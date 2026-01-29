import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Project } from '@/modules/project/types'

interface ProjectState {
  projects: (Project & { id: string })[]
  activeProject: (Project & { id: string }) | null
  loading: boolean

  setProjects: (projects: (Project & { id: string })[]) => void
  setActiveProject: (project: (Project & { id: string }) | null) => void
  setLoading: (loading: boolean) => void
  reset: () => void
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set) => ({
      projects: [],
      activeProject: null,
      loading: false,

      setProjects: (projects) => set({ projects }),
      setActiveProject: (activeProject) => set({ activeProject }),
      setLoading: (loading) => set({ loading }),
      reset: () => set({ projects: [], activeProject: null, loading: false }),
    }),
    {
      name: 'stairtup-project-store',
      partialize: (state) => ({
        activeProject: state.activeProject,
        projects: state.projects,
      }),
    },
  ),
)
