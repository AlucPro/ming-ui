import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { version } from '../../package.json'
import { useI18n } from '../lib/i18n'

export const VERSION = version

const NAV = [
  { id: 'start', href: '/start/', zh: '快速开始', en: 'Start' },
  { id: 'foundations', href: '/foundations/', zh: '主题', en: 'Theme' },
  { id: 'components', href: '/components/', zh: '组件', en: 'Components' },
  { id: 'patterns', href: '/patterns/', zh: '示例', en: 'Examples' },
  { id: 'ai', href: '/ai/', zh: 'AI', en: 'AI' },
  { id: 'versions', href: '/versions/', zh: '版本', en: 'Versions' },
]

interface TocItem {
  id: string
  text: string
}

function collectToc(root: HTMLElement): TocItem[] {
  return Array.from(root.querySelectorAll<HTMLElement>('.docs-section > h2[id]'))
    .map((heading) => ({
      id: heading.id,
      text: (heading.textContent ?? '').replace(/\s+/g, ' ').trim(),
    }))
    .filter((item) => item.id.length > 0 && item.text.length > 0 && item.text.length <= 64)
}

function TocLinks({ items }: { items: TocItem[] }) {
  const { pick } = useI18n()
  if (items.length === 0) {
    return <p className="docs-meta">{pick('本页暂无小节。', 'No sections on this page.')}</p>
  }
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`}>{item.text}</a>
        </li>
      ))}
    </ul>
  )
}

interface DocsLayoutProps {
  /** Which primary nav item is the current page (aria-current="page"). */
  active: string
  children: ReactNode
}

/**
 * Site chrome shared by every static page: skip link, sticky header, a
 * left-hand table of contents on wide screens (collapsed <details> above the
 * article below 900px) and the footer. TOC entries are derived from the h2
 * headings that actually rendered in <main>, so they can never point at
 * missing anchors.
 */
export default function DocsLayout({ active, children }: DocsLayoutProps) {
  const { locale, toggleLocale, pick } = useI18n()
  const [toc, setToc] = useState<TocItem[]>([])

  useEffect(() => {
    const root = document.getElementById('content')
    if (!root) return undefined
    setToc(collectToc(root))
    // The page chunk may finish loading after the browser's initial anchor navigation.
    const target = document.getElementById(location.hash.slice(1))
    if (target && root.contains(target)) target.scrollIntoView()
  }, [locale])

  return (
    <>
      <a className="docs-skip" href="#content">{pick('跳到正文', 'Skip to content')}</a>
      <header className="docs-header">
        <div className="docs-header-inner">
          <a className="docs-brand" href="/"><img src="/ming-ui.svg" width="24" height="24" alt="" />Ming / UI</a>
          <span className="docs-version" aria-label={pick(`版本 ${VERSION}`, `Version ${VERSION}`)}>v{VERSION}</span>
          <nav className="docs-nav" aria-label={pick('站点导航', 'Site navigation')}>
            {NAV.map((item) => (
              <a key={item.id} href={item.href} aria-current={active === item.id ? 'page' : undefined}>
                {pick(item.zh, item.en)}
              </a>
            ))}
            <button
              type="button"
              className="docs-lang-switcher"
              data-i18n-switcher=""
              lang={locale === 'en' ? 'zh-CN' : 'en'}
              aria-label={locale === 'en' ? 'Switch language to Chinese' : 'Switch language to English'}
              onClick={toggleLocale}
            >
              {locale === 'en' ? '中文' : 'EN'}
            </button>
          </nav>
        </div>
      </header>

      <div className="docs-frame">
        <aside className="docs-sidebar">
          <nav className="docs-toc" aria-label={pick('本页目录', 'On this page')}>
            <p className="docs-toc-title">{pick('本页目录', 'On this page')}</p>
            <TocLinks items={toc} />
          </nav>
        </aside>
        <div className="docs-main">
          <details className="docs-toc-mobile">
            <summary>{pick('本页目录', 'On this page')}</summary>
            <nav aria-label={pick('本页目录（窄屏）', 'On this page (mobile)')}>
              <TocLinks items={toc} />
            </nav>
          </details>
          <main id="content" tabIndex={-1}>
            {children}
          </main>
        </div>
      </div>

      <footer className="docs-footer">
        <div className="docs-footer-inner">
          <span>Ming UI v{VERSION}</span>
          <span className="docs-footer-links">
            <a href="/ai/">{pick('AI 指南', 'AI guide')}</a>
            <a href="/versions/">{pick('版本记录', 'Versions')}</a>
            <a href="/patterns/">{pick('交互模式', 'Patterns')}</a>
          </span>
        </div>
      </footer>
    </>
  )
}
