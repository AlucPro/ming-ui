import DocsLayout from '../components/DocsLayout'
import { COMPONENT_DOCS, localizeComponentDoc } from '../data/components'
import type { ComponentDoc } from '../data/components'
import { useI18n } from '../lib/i18n'

function Card({ doc }: { doc: ComponentDoc }) {
  const { pick } = useI18n()
  return (
    <article className="docs-card" id={doc.slug} data-component-anchor={doc.slug}>
      <div className="docs-card-meta">
        <span>{doc.kind === 'react' ? 'React' : 'HTML / CSS'}</span>
        <code>.{doc.className}</code>
      </div>
      <h3><a href={`/components/${doc.slug}/`}>{doc.name}</a></h3>
      <p>{doc.purpose}</p>
      <div className="docs-card-links">
        <a href={`/components/${doc.slug}/`}>{pick('说明与参数', 'API & notes')}</a>
        <a href={`/components/${doc.slug}/#example`}>{pick('实时示例', 'Live example')}</a>
        <a href={`/components/${doc.slug}/#counterexample`}>{pick('反例', 'Counterexample')}</a>
      </div>
    </article>
  )
}

export default function ComponentsIndexPage() {
  const { locale, pick } = useI18n()
  const docs = COMPONENT_DOCS.map((doc) => localizeComponentDoc(doc, locale))
  const batchA = docs.filter((doc) => doc.batch === 'A')
  const batchB = docs.filter((doc) => doc.batch === 'B')

  return (
    <DocsLayout active="components">
      <nav className="docs-crumbs" aria-label={pick('面包屑', 'Breadcrumb')}>
        <a href="/">{pick('首页', 'Home')}</a> <span aria-hidden="true">/</span> <span aria-current="page">{pick('组件目录', 'Components')}</span>
      </nav>
      <h1 className="docs-h1">{pick('组件目录', 'Components')}</h1>
      <p className="docs-lede">
        {pick(
          '每个组件都有可试用的示例和源码。标有 HTML / CSS 的示例使用原生元素，页面无需安装 React。',
          'Each component ships with a live example and source code. HTML / CSS entries use native elements with no React required.',
        )}
      </p>

      <ul className="docs-chips" aria-label={pick('按名称查找组件', 'Jump to component')}>
        {COMPONENT_DOCS.map((doc) => (
          <li key={doc.slug}><a href={`#${doc.slug}`}>{doc.name}</a></li>
        ))}
      </ul>

      <section className="docs-section" id="batch-a" data-doc-section="batch-a" aria-labelledby="batch-a-title">
        <h2 id="batch-a-title">{pick('列表与操作', 'Lists & actions')}</h2>
        <div className="docs-cards">
          {batchA.map((doc) => <Card key={doc.slug} doc={doc} />)}
        </div>
      </section>

      <section className="docs-section" id="batch-b" data-doc-section="batch-b" aria-labelledby="batch-b-title">
        <h2 id="batch-b-title">{pick('阅读与导航', 'Reading & navigation')}</h2>
        <div className="docs-cards">
          {batchB.map((doc) => <Card key={doc.slug} doc={doc} />)}
        </div>
      </section>

      <nav className="docs-pager" aria-label={pick('文档翻页', 'Pagination')}>
        <a href="/foundations/" rel="prev">{pick('主题基础', 'Theme')}</a>
        <a href="/patterns/" rel="next">{pick('交互示例', 'Examples')}</a>
      </nav>
    </DocsLayout>
  )
}
