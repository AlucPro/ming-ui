import { Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import '@alucpro/ming-ui-core/prose.css'
import './docs.css'

const HomePage = lazy(() => import('./pages/HomePage'))
const StartPage = lazy(() => import('./pages/StartPage'))
const FoundationsPage = lazy(() => import('./pages/FoundationsPage'))
const ComponentsIndexPage = lazy(() => import('./pages/ComponentsIndexPage'))
const ComponentPage = lazy(() => import('./pages/ComponentPage'))
const PatternsPage = lazy(() => import('./pages/PatternsPage'))
const AiPage = lazy(() => import('./pages/AiPage'))
const VersionsPage = lazy(() => import('./pages/VersionsPage'))

function NotFound() {
  return (
    <main id="content" tabIndex={-1} style={{ padding: '48px 20px', maxWidth: 720, margin: '0 auto' }}>
      <p className="docs-kicker">404</p>
      <h1 className="docs-h1">这一页不存在</h1>
      <p>回到 <a href="/">首页</a> 或 <a href="/components/">组件目录</a>。</p>
    </main>
  )
}

function App() {
  const page = document.body.dataset.page ?? 'home'
  const slug = document.body.dataset.slug ?? ''
  switch (page) {
    case 'home':
      return <HomePage />
    case 'start':
      return <StartPage />
    case 'foundations':
      return <FoundationsPage />
    case 'components':
      return <ComponentsIndexPage />
    case 'component':
      return <ComponentPage slug={slug} />
    case 'patterns':
      return <PatternsPage />
    case 'ai':
      return <AiPage />
    case 'versions':
      return <VersionsPage />
    default:
      return <NotFound />
  }
}

const container = document.getElementById('app')
if (!container) {
  throw new Error('Missing #app container')
}

createRoot(container).render(
  <Suspense fallback={<div className="docs-loading" role="status">正在加载文档…</div>}>
    <App />
  </Suspense>,
)
