import DocsLayout from '../components/DocsLayout'
import Section from '../components/Section'
import { useState } from 'react'
import { SearchField } from '@alucpro/ming-ui-react'
import { COMPONENT_DOCS, localizeComponentDoc } from '../data/components'
import { useI18n } from '../lib/i18n'

export default function HomePage() {
  const { locale, pick } = useI18n()
  const [query, setQuery] = useState('')
  const docs = COMPONENT_DOCS.map(doc => localizeComponentDoc(doc, locale))
  const matches = docs.filter(doc =>
    (doc.name + ' ' + doc.purpose).toLowerCase().includes(query.toLowerCase().trim()))
  return (
    <DocsLayout active="home">
      <div className="docs-hero">
        <h1 className="docs-h1">Ming UI</h1>
        <p className="docs-lede">
          {pick(
            '写博客、做编辑器和任务列表，都可以用这套浅色主题。下载一份 CSS 就能排好中英文正文。需要搜索、筛选或弹窗时，还可以用 React 组件。',
            'A light theme for blogs, editors, and task lists. Start with one CSS file for clean Chinese and English reading. Add React when you need search, filters, or dialogs.',
          )}
        </p>
        <div className="docs-actions">
          <a className="docs-btn docs-btn--primary" href="/start/">{pick('下载与安装', 'Install')}</a>
          <a className="docs-btn" href="/components/">{pick('浏览 15 个组件', 'Browse 15 components')}</a>
        </div>
      </div>
      <Section id="search" title={pick('找组件', 'Find a component')}>
        <SearchField
          label={pick('搜索组件', 'Search components')}
          placeholder={pick('搜名称或用途，如 Dialog、表格', 'Search by name or use, e.g. Dialog')}
          value={query}
          onValueChange={setQuery}
        />
        <ul className="docs-chips">
          {matches.map(doc => <li key={doc.slug}><a href={'/components/' + doc.slug + '/'}>{doc.name}</a></li>)}
        </ul>
        <output>
          {matches.length
            ? locale === 'en'
              ? `${matches.length} ${matches.length === 1 ? 'component' : 'components'}`
              : `${matches.length} 个组件`
            : pick('没找到这个组件。试试“搜索”或“表格”。', 'No matching components. Try "Search" or "Dialog".')}
        </output>
        <p><a href="/components/search-field/">{pick('这个搜索框怎么写？查看 SearchField 示例', 'See how this search field is built →')}</a></p>
      </Section>
      <Section id="reading" title={pick('中英文排版', 'Chinese & English reading')}>
        <article className="ming-prose" lang="zh-CN">
          <p>天刚亮，山脊从雾里露出来。翻开笔记，昨天的路线旁边只写了一行字。</p>
          <blockquote lang="en">06:42 — Follow the creek to the old bridge.</blockquote>
        </article>
        <p>
          <a href="/components/prose/">{pick('正文排版', 'Prose')}</a> ·{' '}
          <a href="/components/code-block/">{pick('代码块', 'Code block')}</a> ·{' '}
          <a href="/components/data-table/">{pick('表格', 'Data table')}</a>
        </p>
      </Section>
      <Section id="examples" title={pick('交互示例', 'Interactive examples')}>
        <ul>
          <li>
            <a href="/patterns/#scenario-blog">{pick('文章目录', 'Blog archive')}</a>{'　'}
            {pick('按年份和主题找文章，读完回到刚才选中的标题。', 'Filter posts by year and topic, then return right to the title you picked.')}
          </li>
          <li>
            <a href="/patterns/#scenario-admin">{pick('编辑列表', 'Editor list')}</a>{'　'}
            {pick('模拟断网，再试一次刷新，看看搜索词是否还在。', 'Go offline, retry a refresh, and see your search query stay intact.')}
          </li>
          <li>
            <a href="/patterns/#scenario-macos">{pick('桌面任务', 'Desktop tasks')}</a>{'　'}
            {pick('在 1,000 条任务中搜索，用键盘打开详情。', 'Search 1,000 tasks and open details from the keyboard.')}
          </li>
        </ul>
      </Section>
    </DocsLayout>
  )
}
