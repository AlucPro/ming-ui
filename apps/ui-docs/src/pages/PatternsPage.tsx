import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import DocsLayout from '../components/DocsLayout'
import Section from '../components/Section'
import AdminScenario from '../patterns/AdminScenario'
import BlogScenario from '../patterns/BlogScenario'
import MacosScenario from '../patterns/MacosScenario'

type TabId = 'admin' | 'blog' | 'macos'

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'admin', label: '编辑列表' },
  { id: 'blog', label: '文章目录' },
  { id: 'macos', label: '桌面任务' },
]

function tabFromHash(hash: string): TabId | null {
  const match = hash.match(/^#scenario-(admin|blog|macos)$/)
  return match ? (match[1] as TabId) : null
}

const initialTab: TabId = tabFromHash(window.location.hash) ?? 'admin'

/**
 * /patterns/ — Admin, Blog and macOS scenarios in one tabbed page.
 * Panels are mounted lazily the first time they are selected and then kept
 * (hidden) so each scenario preserves its own state. #scenario-admin,
 * #scenario-blog and #scenario-macos are real anchors: arriving with a hash
 * or following an in-page anchor activates the matching tab.
 */
export default function PatternsPage() {
  const [active, setActive] = useState<TabId>(initialTab)
  const [mounted, setMounted] = useState<Record<TabId, boolean>>({
    admin: initialTab === 'admin',
    blog: initialTab === 'blog',
    macos: initialTab === 'macos',
  })
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const activate = useCallback((id: TabId, updateHash = true): void => {
    setActive(id)
    setMounted((previous) => (previous[id] ? previous : { ...previous, [id]: true }))
    if (updateHash && window.location.hash !== `#scenario-${id}`) {
      window.history.replaceState(null, '', `#scenario-${id}`)
    }
  }, [])

  useEffect(() => {
    const onHashChange = (): void => {
      const id = tabFromHash(window.location.hash)
      if (id) activate(id, false)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [activate])

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = TABS.length - 1
    if (nextIndex === null) return
    event.preventDefault()
    const target = TABS[nextIndex]
    activate(target.id)
    tabRefs.current[nextIndex]?.focus()
  }

  return (
    <DocsLayout active="patterns">
      <h1 className="docs-h1">交互示例</h1>
      <p className="docs-lede">试着筛选文章、模拟断网或用键盘查看任务。切换标签会保留你的操作，刷新页面就能重来。</p>
      <div className="docs-tabs" role="tablist" aria-label="交互场景">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => { tabRefs.current[index] = node }}
            type="button"
            role="tab"
            className="docs-tab"
            id={`tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`scenario-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => activate(tab.id)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        className="docs-tabpanel"
        role="tabpanel"
        id="scenario-admin"
        aria-labelledby="tab-admin"
        hidden={active !== 'admin'}
      >
        {mounted.admin ? <AdminScenario /> : <p className="docs-loading">正在加载…</p>}
      </div>
      <div
        className="docs-tabpanel"
        role="tabpanel"
        id="scenario-blog"
        aria-labelledby="tab-blog"
        hidden={active !== 'blog'}
      >
        {mounted.blog ? <BlogScenario /> : <p className="docs-loading">正在加载…</p>}
      </div>
      <div
        className="docs-tabpanel"
        role="tabpanel"
        id="scenario-macos"
        aria-labelledby="tab-macos"
        hidden={active !== 'macos'}
      >
        {mounted.macos ? <MacosScenario /> : <p className="docs-loading">正在加载…</p>}
      </div>

      <Section id="tips" title="可以这样试">
        <ul>
          <li>编辑列表里搜索 quiet，点 Simulate offline。断网时还能看上次的结果，点 Retry 继续编辑。</li>
          <li>在文章目录里选 Life 和 Undated。没有结果时，点 Clear search 清除两个筛选条件。</li>
          <li>在任务里搜索 Check，按 Tab 选中第一行，按 Enter 打开详情。按 Esc 会回到这一行。</li>
        </ul>
      </Section>
      <Section id="measure" title="如何看懂任务列表的测速结果">
        <p>运行测速会连续切换 30 次搜索词。每次从开始筛选计时，直到更新列表后的下一次动画帧回调。P95 表示约 95% 的样本耗时不超过这个数值。</p>
        <p>结果受设备和浏览器负载影响，适合在同一设备上比较。它不包含网络耗时，也不能代表原生应用的性能。</p>
      </Section>
      <nav className="docs-pager" aria-label="文档翻页">
        <a href="/components/" rel="prev">组件目录</a>
        <a href="/ai/" rel="next">AI 指南</a>
      </nav>
    </DocsLayout>
  )
}
