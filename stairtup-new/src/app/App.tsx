import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AuthProvider from '@/core/auth/AuthContext'
import AuthGuard from '@/core/auth/AuthGuard'
import MainLayout from '@/shared/layout/MainLayout'
import RootRedirect from './RootRedirect'
import { ToastContainer, Spinner } from '@/shared/ui'
import AIDebugPanel from '@/shared/layout/AIDebugPanel'
import { useAuth } from '@/core/auth/useAuth'

// Auth pages
const LoginPage = lazy(() => import('@/modules/auth/LoginPage'))
const SignupPage = lazy(() => import('@/modules/auth/SignupPage'))
const ForgotPasswordPage = lazy(() => import('@/modules/auth/ForgotPasswordPage'))

// Project pages
const ProjectSelectPage = lazy(() => import('@/modules/project/ProjectSelectPage'))
const ProjectCreatePage = lazy(() => import('@/modules/project/ProjectCreatePage'))

// Onboarding
const OnboardingWizard = lazy(() => import('@/modules/onboarding/OnboardingWizard'))

// Overview
const DashboardPage = lazy(() => import('@/modules/dashboard/DashboardPage'))
const DashboardAlt = lazy(() => import('@/modules/dashboard/DashboardAlt'))
const DashboardAlt3 = lazy(() => import('@/modules/dashboard/DashboardAlt3'))

// Idea Forge
const IdeaForgePage = lazy(() => import('@/modules/build/idea-forge/IdeaForgePage'))
const CoreProfilePage = lazy(() => import('@/modules/build/idea-forge/core-profile/CoreProfilePage'))
const MarketIntelPage = lazy(() => import('@/modules/build/idea-forge/market-intel/MarketIntelPage'))
const ValidationPage = lazy(() => import('@/modules/build/idea-forge/validation/ValidationPage'))
const PivotLabPage = lazy(() => import('@/modules/build/idea-forge/pivot-lab/PivotLabPage'))

// Mentor
const ChatPage = lazy(() => import('@/modules/mentor/chat/ChatPage'))
const HistoryPage = lazy(() => import('@/modules/mentor/history/HistoryPage'))
const PersonaPage = lazy(() => import('@/modules/mentor/persona/PersonaPage'))

// Growth Engine
const GrowthEnginePage = lazy(() => import('@/modules/growth-engine/GrowthEnginePage'))
const GrowthOverview = lazy(() => import('@/modules/growth-engine/GrowthOverview'))
const ChannelsPage = lazy(() => import('@/modules/growth-engine/channels/ChannelsPage'))
const ContentCalendarPage = lazy(() => import('@/modules/growth-engine/content/ContentCalendarPage'))
const SEOPage = lazy(() => import('@/modules/growth-engine/seo/SEOPage'))
const SocialMediaPage = lazy(() => import('@/modules/growth-engine/social/SocialMediaPage'))

// Product Roadmap
const ProductRoadmapPage = lazy(() => import('@/modules/product-roadmap/ProductRoadmapPage'))
const BacklogPage = lazy(() => import('@/modules/product-roadmap/backlog/BacklogPage'))
const RoadmapTimelinePage = lazy(() => import('@/modules/product-roadmap/timeline/RoadmapTimelinePage'))
const StoryMapPage = lazy(() => import('@/modules/product-roadmap/story-map/StoryMapPage'))

// Business Simulator
const BusinessSimulatorPage = lazy(() => import('@/modules/business-simulator/BusinessSimulatorPage'))
const FinancialDashboardPage = lazy(() => import('@/modules/business-simulator/dashboard/DashboardPage'))
const RevenueModelPage = lazy(() => import('@/modules/business-simulator/revenue/RevenueModelPage'))
const ExpenseTrackerPage = lazy(() => import('@/modules/business-simulator/expenses/ExpenseTrackerPage'))
const RunwayCalculatorPage = lazy(() => import('@/modules/business-simulator/runway/RunwayCalculatorPage'))
const ScenariosPlanningPage = lazy(() => import('@/modules/business-simulator/scenarios/ScenariosPlanningPage'))
const BreakEvenPage = lazy(() => import('@/modules/business-simulator/analytics/BreakEvenPage'))

// Admin
import AdminGuard from '@/admin/super-admin/AdminGuard'
const AdminLayout = lazy(() => import('@/admin/super-admin/AdminLayout'))
const AIBrainsPage = lazy(() => import('@/admin/super-admin/ai-brains/AIBrainsPage'))
const UsersPage = lazy(() => import('@/admin/super-admin/users/UsersPage'))
const OnboardingQuestionsPage = lazy(() => import('@/admin/super-admin/onboarding/OnboardingQuestionsPage'))
const XPConfigPage = lazy(() => import('@/admin/super-admin/xp-config/XPConfigPage'))
const SettingsPage = lazy(() => import('@/admin/startup-admin/settings/SettingsPage'))
const MembersPage = lazy(() => import('@/admin/startup-admin/members/MembersPage'))
const MenuSettings = lazy(() => import('@/modules/settings/MenuSettings'))

// Placeholder for locked modules
function LockedPlaceholder() {
  return (
    <div className="text-center py-20">
      <p className="text-5xl mb-4">🔒</p>
      <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Coming Soon</h2>
      <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">This module is not yet available.</p>
    </div>
  )
}

function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
}

function AppRoutes() {
  const { isAdmin } = useAuth()

  return (
    <>
      <ToastContainer />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Onboarding wizard (full-screen, no sidebar) */}
          <Route
            path="/onboarding"
            element={<AuthGuard><OnboardingWizard /></AuthGuard>}
          />

          {/* Project creation (no sidebar) */}
          <Route
            path="/projects/new"
            element={<AuthGuard><ProjectCreatePage /></AuthGuard>}
          />

          {/* Dashboard Alt3 (full-screen Slack-like layout) */}
          <Route
            path="/dashboard/alt3"
            element={<AuthGuard><DashboardAlt3 /></AuthGuard>}
          />

          {/* App shell with sidebar */}
          <Route
            element={<AuthGuard><MainLayout /></AuthGuard>}
          >
            {/* Projects page (with sidebar) */}
            <Route path="/projects" element={<ProjectSelectPage />} />

            <Route path="/dashboard" element={<Navigate to="/dashboard/overview" replace />} />
            <Route path="/dashboard/overview" element={<DashboardAlt />} />
            <Route path="/dashboard/classic" element={<DashboardPage />} />

            {/* BUILD - Idea Forge */}
            <Route path="/build/idea-forge" element={<IdeaForgePage />} />
            <Route path="/build/idea-forge/core-profile" element={<CoreProfilePage />} />
            <Route path="/build/idea-forge/market-intel" element={<MarketIntelPage />} />
            <Route path="/build/idea-forge/validation" element={<ValidationPage />} />
            <Route path="/build/idea-forge/pivot-lab" element={<PivotLabPage />} />

            {/* BUILD - Product Roadmap */}
            <Route path="/build/product-roadmap" element={<ProductRoadmapPage />}>
              <Route index element={<BacklogPage />} />
              <Route path="timeline" element={<RoadmapTimelinePage />} />
              <Route path="story-map" element={<StoryMapPage />} />
            </Route>

            {/* MENTOR */}
            <Route path="/mentor" element={<ChatPage />} />
            <Route path="/mentor/history" element={<HistoryPage />} />
            <Route path="/mentor/persona" element={<PersonaPage />} />

            {/* GROW - Growth Engine */}
            <Route path="/growth" element={<GrowthEnginePage />}>
              <Route index element={<GrowthOverview />} />
              <Route path="channels" element={<ChannelsPage />} />
              <Route path="content" element={<ContentCalendarPage />} />
              <Route path="seo" element={<SEOPage />} />
              <Route path="social" element={<SocialMediaPage />} />
              <Route path="analytics" element={<LockedPlaceholder />} />
            </Route>

            {/* FINANCE - Business Simulator */}
            <Route path="/finance/business-sim" element={<BusinessSimulatorPage />}>
              <Route index element={<FinancialDashboardPage />} />
              <Route path="revenue" element={<RevenueModelPage />} />
              <Route path="expenses" element={<ExpenseTrackerPage />} />
              <Route path="runway" element={<RunwayCalculatorPage />} />
              <Route path="scenarios" element={<ScenariosPlanningPage />} />
              <Route path="analytics" element={<BreakEvenPage />} />
            </Route>

            {/* Locked sections */}
            <Route path="/build/*" element={<LockedPlaceholder />} />
            <Route path="/finance/*" element={<LockedPlaceholder />} />
            <Route path="/fundraise/*" element={<LockedPlaceholder />} />
            <Route path="/company/*" element={<LockedPlaceholder />} />
            <Route path="/tools/*" element={<LockedPlaceholder />} />

            {/* SuperAdmin */}
            <Route path="/admin" element={<AdminGuard><AdminLayout /></AdminGuard>}>
              <Route index element={<AIBrainsPage />} />
              <Route path="ai-brains" element={<AIBrainsPage />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="onboarding" element={<OnboardingQuestionsPage />} />
              <Route path="xp-config" element={<XPConfigPage />} />
            </Route>

            {/* Startup Admin */}
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/settings/menu" element={<MenuSettings />} />
            <Route path="/settings/members" element={<MembersPage />} />
          </Route>

          {/* Root redirect - smart routing based on auth & project state */}
          <Route path="/" element={<RootRedirect />} />

          {/* Default redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      {/* AI Debug Panel - Shows on ALL pages for admins (including onboarding) */}
      {isAdmin && <AIDebugPanel />}
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
