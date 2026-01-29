import { lazy } from 'react'
import type { RouteObject } from 'react-router-dom'

const GrowthEnginePage = lazy(() => import('./GrowthEnginePage'))
const GrowthOverview = lazy(() => import('./GrowthOverview'))
const ChannelsPage = lazy(() => import('./channels/ChannelsPage'))

// Placeholder components for remaining pages
const ContentPage = () => <div className="p-8 text-center text-gray-500">Content Calendar (Coming Soon)</div>
const SEOPage = () => <div className="p-8 text-center text-gray-500">SEO Strategy (Coming Soon)</div>
const SocialPage = () => <div className="p-8 text-center text-gray-500">Social Media (Coming Soon)</div>
const AnalyticsPage = () => <div className="p-8 text-center text-gray-500">Analytics Dashboard (Coming Soon)</div>

export const growthEngineRoutes: RouteObject = {
  path: 'growth',
  element: <GrowthEnginePage />,
  children: [
    {
      index: true,
      element: <GrowthOverview />,
    },
    {
      path: 'channels',
      element: <ChannelsPage />,
    },
    {
      path: 'content',
      element: <ContentPage />,
    },
    {
      path: 'seo',
      element: <SEOPage />,
    },
    {
      path: 'social',
      element: <SocialPage />,
    },
    {
      path: 'analytics',
      element: <AnalyticsPage />,
    },
  ],
}
