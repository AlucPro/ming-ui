import { Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import '@alucpro/ming-ui-core/prose.css'
import './docs.css'
import { I18nProvider, useI18n } from './lib/i18n'

const HomePage = lazy(() => import('./pages/HomePage'))
const StartPage = lazy(() => import('./pages/StartPage'))
const FoundationsPage = lazy(() => import('./pages/FoundationsPage'))
const ComponentsIndexPage = lazy(() => import('./pages/ComponentsIndexPage'))
const ComponentPage = lazy(() => import('./pages/ComponentPage'))
const PatternsPage = lazy(() => import('./pages/PatternsPage'))
const AiPage = lazy(() => import('./pages/AiPage'))
const VersionsPage = lazy(() => import('./pages/VersionsPage'))

function NotFound() {
  const { pick } = useI18n()
  return (
    <main id="content" tabIndex={-1} style={{ padding: '48px 20px', maxWidth: 720, margin: '0 auto' }}>
      <p className="docs-kicker">404</p>
      <h1 className="docs-h1">{pick('这一页不存在', 'Page not found')}</h1>
      <p>
        {pick(
          <>回到 <a href="/">首页</a> 或 <a href="/components/">组件目录</a>。</>,
          <>Go back <a href="/">home</a> or browse the <a href="/components/">components</a>.</>,
        )}
      </p>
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

function Root() {
  const { pick } = useI18n()
  return (
    <Suspense fallback={<div className="docs-loading" role="status">{pick('正在加载文档…', 'Loading docs…')}</div>}>
      <App />
    </Suspense>
  )
}

const container = document.getElementById('app')
if (!container) {
  throw new Error('Missing #app container')
}

createRoot(container).render(
  <I18nProvider>
    <Root />
  </I18nProvider>,
)
