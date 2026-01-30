import { Outlet } from 'react-router-dom'
import { useUIStore } from '@/core/store/uiStore'
import Sidebar from './Sidebar'
import Header from './Header'
import MobileNav from './MobileNav'
import ChatWidget from '@/modules/mentor/chat/ChatWidget'

export default function MainLayout() {
  const { sidebarOpen, setSidebarOpen, isTransitioning } = useUIStore()

  // Debug
  if (isTransitioning) {
    console.log('[MainLayout] isTransitioning = TRUE - overlay should be visible')
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-[#1a1d2e]">
      {/* Desktop sidebar */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-50 w-64 md:hidden">
            <Sidebar />
          </div>
        </>
      )}

      {/* Main content area */}
      <main className="flex-1 overflow-y-auto relative">
        <Header />
        <div className={`p-6 space-y-6 transition-all duration-500 ${
          isTransitioning
            ? 'opacity-0 scale-95 blur-sm'
            : 'opacity-100 scale-100 blur-0'
        }`}>
          <Outlet />
        </div>

        {/* Project transition overlay */}
        {isTransitioning && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gradient-to-br from-coral-500 via-coral-600 to-pink-600 animate-fade-in">
            <div className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <i className="fas fa-rocket text-4xl text-white animate-bounce"></i>
              </div>
              <p className="text-white text-lg font-semibold">Switching projects...</p>
            </div>
          </div>
        )}
      </main>

      {/* Mobile bottom nav */}
      <MobileNav />

      {/* Spark chat widget */}
      <ChatWidget />
    </div>
  )
}
