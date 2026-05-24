import React, { Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ErrorBoundary } from './common/components/ErrorBoundary.jsx'
import { Loading } from './common/components/Loading.jsx'

const ProfilePage = React.lazy(() => import('./user_profile/ProfileSelector.jsx'))
const FeedPage = React.lazy(() => import('./feed_ui/FeedPage.jsx'))
const DetailPage = React.lazy(() => import('./card_detail/DetailPage.jsx'))
const GraphPage = React.lazy(() => import('./graph_decompose/GraphView.jsx'))

function AppLoader() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: 'var(--color-bg)',
    }}>
      <Loading type="streaming" text="加载中" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Suspense fallback={<AppLoader />}>
          <Routes>
            <Route path="/" element={<Navigate to="/profile" replace />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/feed" element={<FeedPage />} />
            <Route path="/card/:id" element={<DetailPage />} />
            <Route path="/graph" element={<GraphPage />} />
            <Route path="*" element={<Navigate to="/profile" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
