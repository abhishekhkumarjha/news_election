import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/ErrorBoundary'
import { Landing } from './pages/Landing'

const SignIn = lazy(() => import('./pages/SignIn'))
const AppShell = lazy(() => import('./app/AppShell'))
const Overview = lazy(() => import('./pages/modules/Overview'))
const Sentiment = lazy(() => import('./pages/modules/Sentiment'))
const Topics = lazy(() => import('./pages/modules/Topics'))
const News = lazy(() => import('./pages/modules/News'))
const Candidates = lazy(() => import('./pages/modules/Candidates'))
const Constituencies = lazy(() => import('./pages/modules/Constituencies'))
const Forecast = lazy(() => import('./pages/modules/Forecast'))
const History = lazy(() => import('./pages/modules/History'))
const Surveys = lazy(() => import('./pages/modules/Surveys'))
const Misinformation = lazy(() => import('./pages/modules/Misinformation'))
const Assistant = lazy(() => import('./pages/modules/Assistant'))
const Reports = lazy(() => import('./pages/modules/Reports'))
const Settings = lazy(() => import('./pages/modules/Settings'))
const DataSources = lazy(() => import('./pages/modules/DataSources'))
const NotFound = lazy(() => import('./pages/NotFound'))

function Boot() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-900" role="status" aria-label="Loading">
      <div className="h-0.5 w-40 overflow-hidden rounded-full bg-ink-700">
        <div className="scan-shimmer h-full w-full" />
      </div>
    </div>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <ErrorBoundary fullPage>
      <Suspense fallback={<Boot />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/app" element={<AppShell />}>
            <Route index element={<Overview />} />
            <Route path="sentiment" element={<Sentiment />} />
            <Route path="topics" element={<Topics />} />
            <Route path="news" element={<News />} />
            <Route path="candidates" element={<Candidates />} />
            <Route path="constituencies" element={<Constituencies />} />
            <Route path="forecast" element={<Forecast />} />
            <Route path="history" element={<History />} />
            <Route path="surveys" element={<Surveys />} />
            <Route path="misinformation" element={<Misinformation />} />
            <Route path="assistant" element={<Assistant />} />
            <Route path="reports" element={<Reports />} />
            <Route path="settings" element={<Settings />} />
            <Route path="data" element={<DataSources />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
