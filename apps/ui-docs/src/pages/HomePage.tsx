import DocsLayout from '../components/DocsLayout'
import Section from '../components/Section'
import { useState } from 'react'
import { SearchField } from '@alucpro/ming-ui-react'
import { COMPONENT_DOCS } from '../data/components'

export default function HomePage() {
  const [query, setQuery] = useState('')
  const matches = COMPONENT_DOCS.filter(doc =>
    (doc.name + ' ' + doc.purpose).toLowerCase().includes(query.toLowerCase().trim()))
  return (
    <DocsLayout active="home">
      <div className="docs-hero">
        <h1 className="docs-h1">Ming UI</h1>
        <p className="docs-lede">写博客、做编辑器和任务列表，都可以用这套浅色主题。下载一份 CSS 就能排好中英文正文。需要搜索、筛选或弹窗时，还可以用 React 组件。</p>
        <div className="docs-actions">
          <a className="docs-btn docs-btn--primary" href="/start/">下载与安装</a>
          <a className="docs-btn" href="/components/">浏览 15 个组件</a>
        </div>
      </div>
      <Section id="search" title="找组件">
        <SearchField label="搜索组件" placeholder="搜名称或用途，如 Dialog、表格" value={query} onValueChange={setQuery} />
        <ul className="docs-chips">
          {matches.map(doc => <li key={doc.slug}><a href={'/components/' + doc.slug + '/'}>{doc.name}</a></li>)}
        </ul>
        <output>{matches.length ? matches.length + ' 个组件' : '没找到这个组件。试试“搜索”或“表格”。'}</output>
        <p><a href="/components/search-field/">这个搜索框怎么写？查看 SearchField 示例</a></p>
      </Section>
      <Section id="reading" title="中英文排版">
        <article className="ming-prose" lang="zh-CN">
          <p>天刚亮，山脊从雾里露出来。翻开笔记，昨天的路线旁边只写了一行字。</p>
          <blockquote lang="en">06:42 — Follow the creek to the old bridge.</blockquote>
        </article>
        <p><a href="/components/prose/">正文排版</a> · <a href="/components/code-block/">代码块</a> · <a href="/components/data-table/">表格</a></p>
      </Section>
      <Section id="examples" title="交互示例">
        <ul>
          <li><a href="/patterns/#scenario-blog">文章目录</a>　按年份和主题找文章，读完回到刚才选中的标题。</li>
          <li><a href="/patterns/#scenario-admin">编辑列表</a>　模拟断网，再试一次刷新，看看搜索词是否还在。</li>
          <li><a href="/patterns/#scenario-macos">桌面任务</a>　在 1,000 条任务中搜索，用键盘打开详情。</li>
        </ul>
      </Section>
    </DocsLayout>
  )
}
