import { useEffect, useRef } from 'react'
import CodeView from '../components/CodeView'
import DocsLayout from '../components/DocsLayout'
import { PropsTable, StructureTable } from '../components/PropsTable'
import RichText from '../components/RichText'
import Section from '../components/Section'
import { COMPONENT_DOCS, getComponentDoc } from '../data/components'
import type { ComponentDoc } from '../data/components'
import { copyText } from '../lib/copy'
import { getExample, hasExample } from '../lib/examples'
import type { ExampleModule } from '../lib/examples'

/**
 * Renders the live example: the React module is the real import from
 * @alucpro/ming-ui-react; HTML is injected verbatim. HTML examples that include the
 * optional CodeBlock toolbar get their .ming-code-copy buttons wired here
 * (copy is site enhancement; the HTML itself stays static).
 */
function ExampleLive({ example, name }: { example: ExampleModule; name: string }) {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root || example.kind !== 'html') return undefined
    const onClick = (event: Event): void => {
      const target = event.target
      if (!(target instanceof Element)) return
      const button = target.closest<HTMLButtonElement>('.ming-code-copy')
      if (!button || !root.contains(button)) return
      const pre = button.closest('.ming-code-toolbar')?.nextElementSibling
      const code = pre && pre.tagName === 'PRE' ? pre.textContent ?? '' : ''
      if (!code) return
      event.preventDefault()
      const status = root.querySelector<HTMLElement>('[data-html-copy-status]')
      void copyText(code)
        .then(() => {
          button.textContent = 'Copied'
          if (status) status.textContent = '代码已复制到剪贴板'
          window.setTimeout(() => {
            button.textContent = 'Copy'
          }, 1800)
        })
        .catch(() => {
          if (status) status.textContent = '复制失败。请选中代码，手动复制。'
        })
    }
    root.addEventListener('click', onClick)
    return () => root.removeEventListener('click', onClick)
  }, [example])

  if (example.kind === 'html') {
    return (
      <div className="docs-example-live docs-example-live--html" data-example={name} data-example-live={example.key} data-example-kind="html" ref={rootRef}>
        <div className="docs-html-inject" dangerouslySetInnerHTML={{ __html: example.raw }} />
        <span className="docs-sr-only" role="status" aria-live="polite" data-html-copy-status="" />
      </div>
    )
  }

  const Component = example.Component
  return (
    <div className="docs-example-live" data-example={name} data-example-live={example.key} data-example-kind="react" ref={rootRef}>
      {Component ? <Component /> : <p role="alert">无法显示示例。请检查 {example.file} 是否有默认导出。</p>}
    </div>
  )
}

function ComponentArticle({ doc }: { doc: ComponentDoc }) {
  const example = hasExample(doc.exampleKey) ? getExample(doc.exampleKey) : null
  const index = COMPONENT_DOCS.findIndex((item) => item.slug === doc.slug)
  const previous = COMPONENT_DOCS[(index - 1 + COMPONENT_DOCS.length) % COMPONENT_DOCS.length]
  const next = COMPONENT_DOCS[(index + 1) % COMPONENT_DOCS.length]
  return (
    <>
      <nav className="docs-crumbs" aria-label="面包屑">
        <a href="/components/">组件目录</a> <span aria-hidden="true">/</span> <span aria-current="page">{doc.name}</span>
      </nav>
      <h1 className="docs-h1">{doc.name}</h1>
      <div className="docs-h1-meta">
        <span>{doc.kind === 'react' ? 'React' : 'HTML / CSS'}</span>
        <code>.{doc.className}</code>
      </div>
      <p className="docs-lede"><RichText text={doc.purpose} /></p>
      <div className="docs-body docs-intro"><p><RichText text={doc.intro} /></p></div>

      <Section id="example" title="实时示例">
        {example ? (
          <>
            <ExampleLive example={example} name={doc.name} />
            <CodeView code={example.raw} label={`${doc.exampleFile} · 完整示例源码`} name={`${doc.exampleKey}-source`} />
          </>
        ) : (
          <p role="alert">暂时无法显示示例。请先看下方的用法。</p>
        )}
      </Section>

      <Section id="usage" title="基本用法">
        <p>按<a href="/start/">快速开始</a>引入样式。{doc.kind === 'react' && <>还需安装 <code>@alucpro/ming-ui-react</code>。</>}</p>
        <CodeView code={doc.usage} label={doc.kind === 'react' ? 'React · TSX' : 'HTML'} name={`${doc.slug}-usage`} />
      </Section>

      <Section id="api" title={doc.kind === 'react' ? '参数（React props）' : 'HTML 结构'}>
        {doc.kind === 'react' && doc.props ? <PropsTable rows={doc.props} /> : null}
        {doc.kind === 'html' && doc.structure ? <StructureTable rows={doc.structure} /> : null}
      </Section>

      <Section id="defaults" title="默认值">
        <ul>
          {doc.defaults.map((item, itemIndex) => <li key={itemIndex}><RichText text={item} /></li>)}
        </ul>
      </Section>

      <Section id="states" title="状态">
        <div className="docs-table-wrap" role="region" aria-label={`${doc.name} 状态说明表`} tabIndex={0}>
          <table className="docs-table docs-table--compact" data-testid="states-table">
            <caption className="docs-sr-only">{doc.name} 状态与行为</caption>
            <thead>
              <tr>
                <th scope="col">状态</th>
                <th scope="col">页面表现</th>
              </tr>
            </thead>
            <tbody>
              {doc.states.map((state) => (
                <tr key={state.name}>
                  <th scope="row"><code>{state.name}</code></th>
                  <td><RichText text={state.description} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="keyboard" title="键盘与无障碍">
        <h3>键盘</h3>
        <ul>
          {doc.keyboard.map((item, itemIndex) => <li key={itemIndex}><RichText text={item} /></li>)}
        </ul>
        <h3>无障碍说明</h3>
        <ul>
          {doc.a11y.map((item, itemIndex) => <li key={itemIndex}><RichText text={item} /></li>)}
        </ul>
      </Section>

      <Section id="counterexample" title="反例与修正">
        <div className="docs-counter">
          <p className="docs-tag docs-tag--wrong">✗ 反例 · {doc.counterexample.title}</p>
          <p><RichText text={doc.counterexample.why} /></p>
          <CodeView code={doc.counterexample.wrong} label="错误用法" name={`${doc.slug}-wrong`} />
          <p className="docs-tag docs-tag--right">✓ 修正</p>
          <CodeView code={doc.counterexample.right} label="修改后" name={`${doc.slug}-right`} />
          <p><RichText text={doc.counterexample.note} /></p>
        </div>
      </Section>

      <Section id="related" title="相关组件">
        <ul className="docs-chips" aria-label="相关组件">
          {doc.related.map((slug) => {
            const target = COMPONENT_DOCS.find((item) => item.slug === slug)
            if (!target) return null
            return <li key={slug}><a href={`/components/${slug}/`}>{target.name}</a></li>
          })}
          {doc.slug === 'module-switcher' ? <li><a href="/patterns/#scenario-macos">查看 Tasks 链接指向的任务列表</a></li> : null}
        </ul>
        <p className="docs-meta"><a href="/components.json" download>下载组件清单</a></p>
      </Section>

      <nav className="docs-pager" aria-label="组件翻页">
        <a href={`/components/${previous.slug}/`} rel="prev" aria-label={`上一个组件：${previous.name}`}>{previous.name}</a>
        <a href={`/components/${next.slug}/`} rel="next" aria-label={`下一个组件：${next.name}`}>{next.name}</a>
      </nav>
      <p className="docs-meta"><a href="/components/">← 返回组件目录</a></p>
    </>
  )
}

export default function ComponentPage({ slug }: { slug: string }) {
  const doc = getComponentDoc(slug)
  if (!doc) {
    return (
      <DocsLayout active="components">
        <p className="docs-kicker">COMPONENTS</p>
        <h1 className="docs-h1">未知组件</h1>
        <p role="alert">没有找到“{slug}”的文档。请在<a href="/components/">组件目录</a>中按名称查找。</p>
      </DocsLayout>
    )
  }
  return (
    <DocsLayout active="components">
      <ComponentArticle doc={doc} />
    </DocsLayout>
  )
}
