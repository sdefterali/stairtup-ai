import { create } from 'zustand'

interface UIState {
  sidebarOpen: boolean
  sidebarCollapsed: boolean
  theme: 'light' | 'dark' | 'system'
  isTransitioning: boolean

  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toggleCollapse: () => void
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setTransitioning: (isTransitioning: boolean) => void
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: false,
  sidebarCollapsed: false,
  theme: (localStorage.getItem('theme') as 'light' | 'dark' | 'system') || 'system',
  isTransitioning: false,

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleCollapse: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setTheme: (theme) => {
    localStorage.setItem('theme', theme)
    set({ theme })
  },
  setTransitioning: (isTransitioning) => set({ isTransitioning }),
}))
