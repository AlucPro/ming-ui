import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'

import { version } from '../../package.json'

export const VERSION = version

const NAV = [
  { id: 'start', href: '/start/', label: '快速开始' },
  { id: 'foundations', href: '/foundations/', label: '主题' },
  { id: 'components', href: '/components/', label: '组件' },
  { id: 'patterns', href: '/patterns/', label: '示例' },
  { id: 'ai', href: '/ai/', label: 'AI' },
  { id: 'versions', href: '/versions/', label: '版本' },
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
  if (items.length === 0) {
    return <p className="docs-meta">本页暂无小节。</p>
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
  const [toc, setToc] = useState<TocItem[]>([])

  useEffect(() => {
    const root = document.getElementById('content')
    if (!root) return undefined
    setToc(collectToc(root))
    // The page chunk may finish loading after the browser's initial anchor navigation.
    const target = document.getElementById(location.hash.slice(1))
    if (target && root.contains(target)) target.scrollIntoView()
  }, [])

  return (
    <>
      <a className="docs-skip" href="#content">跳到正文</a>
      <header className="docs-header">
        <div className="docs-header-inner">
          <a className="docs-brand" href="/"><img src="/ming-ui.svg" width="24" height="24" alt="" />Ming / UI</a>
          <span className="docs-version" aria-label={`版本 ${VERSION}`}>v{VERSION}</span>
          <nav className="docs-nav" aria-label="站点导航">
            {NAV.map((item) => (
              <a key={item.id} href={item.href} aria-current={active === item.id ? 'page' : undefined}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <div className="docs-frame">
        <aside className="docs-sidebar">
          <nav className="docs-toc" aria-label="本页目录">
            <p className="docs-toc-title">本页目录</p>
            <TocLinks items={toc} />
          </nav>
        </aside>
        <div className="docs-main">
          <details className="docs-toc-mobile">
            <summary>本页目录</summary>
            <nav aria-label="本页目录（窄屏）">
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
            <a href="/ai/">AI 指南</a>
            <a href="/versions/">版本记录</a>
            <a href="/patterns/">交互模式</a>
          </span>
        </div>
      </footer>
    </>
  )
}
