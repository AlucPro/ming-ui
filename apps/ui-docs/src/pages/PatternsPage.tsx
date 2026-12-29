import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import DocsLayout from '../components/DocsLayout'
import Section from '../components/Section'
import { useI18n } from '../lib/i18n'
import AdminScenario from '../patterns/AdminScenario'
import BlogScenario from '../patterns/BlogScenario'
import MacosScenario from '../patterns/MacosScenario'

type TabId = 'admin' | 'blog' | 'macos'

const TABS: Array<{ id: TabId; zh: string; en: string }> = [
  { id: 'admin', zh: '编辑列表', en: 'Editor list' },
  { id: 'blog', zh: '文章目录', en: 'Blog archive' },
  { id: 'macos', zh: '桌面任务', en: 'Desktop tasks' },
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
  const { pick } = useI18n()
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
      <h1 className="docs-h1">{pick('交互示例', 'Interactive examples')}</h1>
      <p className="docs-lede">
        {pick(
          '这三个示例都用模拟数据。切换标签会保留搜索词和筛选条件，刷新页面就能从头再试。',
          'All three examples run on mock data. Switching tabs keeps your query and filters; reload to start fresh.',
        )}
      </p>
      <div className="docs-tabs" role="tablist" aria-label={pick('交互场景', 'Scenarios')}>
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
            {pick(tab.zh, tab.en)}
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
        {mounted.admin ? <AdminScenario /> : <p className="docs-loading">{pick('正在加载…', 'Loading…')}</p>}
      </div>
      <div
        className="docs-tabpanel"
        role="tabpanel"
        id="scenario-blog"
        aria-labelledby="tab-blog"
        hidden={active !== 'blog'}
      >
        {mounted.blog ? <BlogScenario /> : <p className="docs-loading">{pick('正在加载…', 'Loading…')}</p>}
      </div>
      <div
        className="docs-tabpanel"
        role="tabpanel"
        id="scenario-macos"
        aria-labelledby="tab-macos"
        hidden={active !== 'macos'}
      >
        {mounted.macos ? <MacosScenario /> : <p className="docs-loading">{pick('正在加载…', 'Loading…')}</p>}
      </div>

      <Section id="tips" title={pick('可以这样试', 'Things to try')}>
        <ul>
          <li>
            {pick(
              <>在“编辑列表”里搜 <code>quiet</code>，点 Simulate offline。列表仍在，但不能新建文章。点 Retry 后会恢复连接，搜索词也还在。</>,
              <>In Editor list, search <code>quiet</code> and click Simulate offline. Rows stay visible while creating is disabled. Click Retry to reconnect with your query intact.</>,
            )}
          </li>
          <li>
            {pick(
              <>在“文章目录”里把 Topic 设为 Life，Year 设为 Undated。没有文章符合这两个条件，点 Clear search 可看全部文章。</>,
              <>In Blog archive, set Topic to Life and Year to Undated. No posts match both—click Clear search to restore the list.</>,
            )}
          </li>
          <li>
            {pick(
              <>在“桌面任务”里搜 <code>Check</code>，会剩下 100 条。按 Tab 把焦点移到第一行，按 Enter 打开详情，按 Esc 回到这一行。</>,
              <>In Desktop tasks, search <code>Check</code> to leave 100 rows. Tab to the first row, press Enter to open details, then press Esc to return.</>,
            )}
          </li>
        </ul>
      </Section>
      <Section id="measure" title={pick('任务搜索有多快？', 'How fast is task search?')}>
        <p>
          {pick(
            '在“桌面任务”里点 Run 1,000-task benchmark。示例会连续切换 30 次搜索词，每次从搜索词改变开始计时，直到列表更新后的下一次动画帧回调。',
            'Click Run 1,000-task benchmark in Desktop tasks. It runs 30 query updates, timing each from input change until the next animation frame after the list renders.',
          )}
        </p>
        <p>
          {pick(
            '把 30 次用时从短到长排列，第 29 个数就是 P95。请在同一设备、相近的浏览器负载下比较。这里测的是浏览器里的本地筛选，不含网络请求时间。',
            'Sorted fastest to slowest, the 29th sample is P95. Compare on the same device under similar load—this measures local filtering only, with no network latency.',
          )}
        </p>
      </Section>
      <nav className="docs-pager" aria-label={pick('文档翻页', 'Pagination')}>
        <a href="/components/" rel="prev">{pick('组件目录', 'Components')}</a>
        <a href="/ai/" rel="next">{pick('AI 指南', 'AI guide')}</a>
      </nav>
    </DocsLayout>
  )
}
