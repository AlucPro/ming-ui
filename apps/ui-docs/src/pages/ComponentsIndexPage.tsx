import DocsLayout from '../components/DocsLayout'
import { COMPONENT_DOCS } from '../data/components'
import type { ComponentDoc } from '../data/components'

function Card({ doc }: { doc: ComponentDoc }) {
  return (
    <article className="docs-card" id={doc.slug} data-component-anchor={doc.slug}>
      <div className="docs-card-meta">
        <span>{doc.kind === 'react' ? 'React' : 'HTML / CSS'}</span>
        <code>.{doc.className}</code>
      </div>
      <h3><a href={`/components/${doc.slug}/`}>{doc.name}</a></h3>
      <p>{doc.purpose}</p>
      <div className="docs-card-links">
        <a href={`/components/${doc.slug}/`}>说明与参数</a>
        <a href={`/components/${doc.slug}/#example`}>实时示例</a>
        <a href={`/components/${doc.slug}/#counterexample`}>反例</a>
      </div>
    </article>
  )
}

export default function ComponentsIndexPage() {
  const batchA = COMPONENT_DOCS.filter((doc) => doc.batch === 'A')
  const batchB = COMPONENT_DOCS.filter((doc) => doc.batch === 'B')

  return (
    <DocsLayout active="components">
      <nav className="docs-crumbs" aria-label="面包屑">
        <a href="/">首页</a> <span aria-hidden="true">/</span> <span aria-current="page">组件目录</span>
      </nav>
      <h1 className="docs-h1">组件目录</h1>
      <p className="docs-lede">每个组件都有可试用的示例和源码。标有 HTML / CSS 的示例使用原生元素，页面无需安装 React。</p>

      <ul className="docs-chips" aria-label="按名称查找组件">
        {COMPONENT_DOCS.map((doc) => (
          <li key={doc.slug}><a href={`#${doc.slug}`}>{doc.name}</a></li>
        ))}
      </ul>

      <section className="docs-section" id="batch-a" data-doc-section="batch-a" aria-labelledby="batch-a-title">
        <h2 id="batch-a-title">列表与操作</h2>
        <div className="docs-cards">
          {batchA.map((doc) => <Card key={doc.slug} doc={doc} />)}
        </div>
      </section>

      <section className="docs-section" id="batch-b" data-doc-section="batch-b" aria-labelledby="batch-b-title">
        <h2 id="batch-b-title">阅读与导航</h2>
        <div className="docs-cards">
          {batchB.map((doc) => <Card key={doc.slug} doc={doc} />)}
        </div>
      </section>

      <nav className="docs-pager" aria-label="文档翻页">
        <a href="/foundations/" rel="prev">主题基础</a>
        <a href="/patterns/" rel="next">交互示例</a>
      </nav>
    </DocsLayout>
  )
}
