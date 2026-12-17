import { createHashRouter, Navigate } from 'react-router'
import { AppShell } from '@/app/layout/AppShell'
import { AnalysisPage } from '@/pages/AnalysisPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { FavoritesPage } from '@/pages/FavoritesPage'
import { PlaceholderPage } from '@/pages/PlaceholderPage'
import { RanksPage } from '@/pages/RanksPage'
import { ScrapePage } from '@/pages/ScrapePage'
import { TrendsPage } from '@/pages/TrendsPage'

export const router = createHashRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'ranks', element: <RanksPage /> },
      { path: 'analysis', element: <AnalysisPage /> },
      { path: 'trends', element: <TrendsPage /> },
      { path: 'scrape', element: <ScrapePage /> },
      { path: 'favorites', element: <FavoritesPage /> },
      {
        path: 'sources',
        element: (
          <PlaceholderPage
            title="数据源"
            description="管理番茄、红果等平台的快照来源。"
          />
        ),
      },
      {
        path: 'settings',
        element: (
          <PlaceholderPage
            title="设置"
            description="配置数据目录、采集参数和界面偏好。"
          />
        ),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
