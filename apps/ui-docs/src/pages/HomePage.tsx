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
        <p className="docs-lede">给文章和工具页面用的一套轻量样式。用等宽数字排好日期，用细线分开列表，给中英文正文各自合适的行距。</p>
        <div className="docs-actions">
          <a className="docs-btn docs-btn--primary" href="/start/">试用样式</a>
          <a className="docs-btn" href="/components/">浏览 15 个组件</a>
        </div>
      </div>
      <Section id="search" title="找组件">
        <SearchField label="搜索组件" placeholder="输入组件名或用途，如 Dialog、表格" value={query} onValueChange={setQuery} />
        <ul className="docs-chips">
          {matches.map(doc => <li key={doc.slug}><a href={'/components/' + doc.slug + '/'}>{doc.name}</a></li>)}
        </ul>
        <output>{matches.length ? matches.length + ' 个组件' : '没找到匹配的组件，试试其他关键词。'}</output>
        <p><a href="/components/search-field/">查看 SearchField 的用法和代码</a></p>
      </Section>
      <Section id="reading" title="排一篇文章">
        <article className="ming-prose" lang="zh-CN">
          <p>天刚亮，山脊从雾里露出来。翻开笔记，昨天的路线旁边只写了一行字。</p>
          <blockquote lang="en">06:42 — Follow the creek to the old bridge.</blockquote>
        </article>
        <p><a href="/components/prose/">正文排版</a> · <a href="/components/code-block/">代码块</a> · <a href="/components/data-table/">表格</a></p>
      </Section>
      <Section id="examples" title="把组件放在一起">
        <ul>
          <li><a href="/patterns/#scenario-blog">文章目录</a>　按年份和主题找文章，读完再回到原来的位置。</li>
          <li><a href="/patterns/#scenario-admin">编辑列表</a>　模拟断网，看看哪些操作还能继续。</li>
          <li><a href="/patterns/#scenario-macos">任务列表</a>　用键盘在一千条任务中找到一条，打开详情。</li>
        </ul>
      </Section>
    </DocsLayout>
  )
}
