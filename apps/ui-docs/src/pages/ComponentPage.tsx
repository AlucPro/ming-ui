import { useEffect, useRef } from 'react'
import CodeView from '../components/CodeView'
import DocsLayout from '../components/DocsLayout'
import { PropsTable, StructureTable } from '../components/PropsTable'
import RichText from '../components/RichText'
import Section from '../components/Section'
import { COMPONENT_DOCS, getComponentDoc, localizeComponentDoc } from '../data/components'
import type { ComponentDoc } from '../data/components'
import { copyText } from '../lib/copy'
import { getExample, hasExample } from '../lib/examples'
import type { ExampleModule } from '../lib/examples'
import { useI18n } from '../lib/i18n'

/**
 * Renders the live example: the React module is the real import from
 * @alucpro/ming-ui-react; HTML is injected verbatim. HTML examples that include the
 * optional CodeBlock toolbar get their .ming-code-copy buttons wired here
 * (copy is site enhancement; the HTML itself stays static).
 */
function ExampleLive({ example, name }: { example: ExampleModule; name: string }) {
  const { pick } = useI18n()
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
          if (status) status.textContent = pick('代码已复制到剪贴板', 'Code copied to clipboard')
          window.setTimeout(() => {
            button.textContent = 'Copy'
          }, 1800)
        })
        .catch(() => {
          if (status) status.textContent = pick('复制失败。请选中代码，手动复制。', 'Copy failed. Select the code and copy manually.')
        })
    }
    root.addEventListener('click', onClick)
    return () => root.removeEventListener('click', onClick)
  }, [example, pick])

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
      {Component ? <Component /> : <p role="alert">{pick(`无法显示示例。请检查 ${example.file} 是否有默认导出。`, `Could not render example. Check that ${example.file} has a default export.`)}</p>}
    </div>
  )
}

function ComponentArticle({ doc }: { doc: ComponentDoc }) {
  const { pick } = useI18n()
  const example = hasExample(doc.exampleKey) ? getExample(doc.exampleKey) : null
  const index = COMPONENT_DOCS.findIndex((item) => item.slug === doc.slug)
  const previous = COMPONENT_DOCS[(index - 1 + COMPONENT_DOCS.length) % COMPONENT_DOCS.length]
  const next = COMPONENT_DOCS[(index + 1) % COMPONENT_DOCS.length]
  return (
    <>
      <nav className="docs-crumbs" aria-label={pick('面包屑', 'Breadcrumb')}>
        <a href="/components/">{pick('组件目录', 'Components')}</a> <span aria-hidden="true">/</span> <span aria-current="page">{doc.name}</span>
      </nav>
      <h1 className="docs-h1">{doc.name}</h1>
      <div className="docs-h1-meta">
        <span>{doc.kind === 'react' ? 'React' : 'HTML / CSS'}</span>
        <code>.{doc.className}</code>
      </div>
      <p className="docs-lede"><RichText text={doc.purpose} /></p>
      <div className="docs-body docs-intro"><p><RichText text={doc.intro} /></p></div>

      <Section id="example" title={pick('实时示例', 'Live example')}>
        {example ? (
          <>
            <ExampleLive example={example} name={doc.name} />
            <CodeView code={example.raw} label={`${doc.exampleFile} · ${pick('完整示例源码', 'Full source')}`} name={`${doc.exampleKey}-source`} />
          </>
        ) : (
          <p role="alert">{pick('暂时无法显示示例。请先看下方的用法。', 'Could not load the live example. See usage below.')}</p>
        )}
      </Section>

      <Section id="usage" title={pick('基本用法', 'Usage')}>
        <p>
          {pick(
            <>按<a href="/start/">快速开始</a>引入样式。{doc.kind === 'react' && <>还需安装 <code>@alucpro/ming-ui-react</code>。</>}</>,
            <>Import the stylesheets as shown in <a href="/start/">Quick start</a>. {doc.kind === 'react' && <>Also install <code>@alucpro/ming-ui-react</code>.</>}</>,
          )}
        </p>
        <CodeView code={doc.usage} label={doc.kind === 'react' ? 'React · TSX' : 'HTML'} name={`${doc.slug}-usage`} />
      </Section>

      <Section id="api" title={doc.kind === 'react' ? pick('参数（React props）', 'Props (React)') : pick('HTML 结构', 'HTML structure')}>
        {doc.kind === 'react' && doc.props ? <PropsTable rows={doc.props} /> : null}
        {doc.kind === 'html' && doc.structure ? <StructureTable rows={doc.structure} /> : null}
      </Section>

      <Section id="defaults" title={pick('默认值', 'Defaults')}>
        <ul>
          {doc.defaults.map((item, itemIndex) => <li key={itemIndex}><RichText text={item} /></li>)}
        </ul>
      </Section>

      <Section id="states" title={pick('状态', 'States')}>
        <div className="docs-table-wrap" role="region" aria-label={pick(`${doc.name} 状态说明表`, `${doc.name} states table`)} tabIndex={0}>
          <table className="docs-table docs-table--compact" data-testid="states-table">
            <caption className="docs-sr-only">{pick(`${doc.name} 状态与行为`, `${doc.name} states and behavior`)}</caption>
            <thead>
              <tr>
                <th scope="col">{pick('状态', 'State')}</th>
                <th scope="col">{pick('页面表现', 'Behavior')}</th>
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

      <Section id="keyboard" title={pick('键盘与无障碍', 'Keyboard & accessibility')}>
        <h3>{pick('键盘', 'Keyboard')}</h3>
        <ul>
          {doc.keyboard.map((item, itemIndex) => <li key={itemIndex}><RichText text={item} /></li>)}
        </ul>
        <h3>{pick('无障碍说明', 'Accessibility notes')}</h3>
        <ul>
          {doc.a11y.map((item, itemIndex) => <li key={itemIndex}><RichText text={item} /></li>)}
        </ul>
      </Section>

      <Section id="counterexample" title={pick('反例与修正', 'Counterexample & fix')}>
        <div className="docs-counter">
          <p className="docs-tag docs-tag--wrong">{pick('✗ 反例 · ', '✗ Avoid · ')}{doc.counterexample.title}</p>
          <p><RichText text={doc.counterexample.why} /></p>
          <CodeView code={doc.counterexample.wrong} label={pick('错误用法', 'Wrong')} name={`${doc.slug}-wrong`} />
          <p className="docs-tag docs-tag--right">{pick('✓ 修正', '✓ Fix')}</p>
          <CodeView code={doc.counterexample.right} label={pick('修改后', 'Fixed')} name={`${doc.slug}-right`} />
          <p><RichText text={doc.counterexample.note} /></p>
        </div>
      </Section>

      <Section id="related" title={pick('相关组件', 'Related components')}>
        <ul className="docs-chips" aria-label={pick('相关组件', 'Related components')}>
          {doc.related.map((slug) => {
            const target = COMPONENT_DOCS.find((item) => item.slug === slug)
            if (!target) return null
            return <li key={slug}><a href={`/components/${slug}/`}>{target.name}</a></li>
          })}
          {doc.slug === 'module-switcher' ? <li><a href="/patterns/#scenario-macos">{pick('查看 Tasks 链接指向的任务列表', 'See the task list behind the Tasks link')}</a></li> : null}
        </ul>
        <p className="docs-meta"><a href="/components.json" download>{pick('下载组件清单', 'Download component manifest')}</a></p>
      </Section>

      <nav className="docs-pager" aria-label={pick('组件翻页', 'Component pagination')}>
        <a href={`/components/${previous.slug}/`} rel="prev" aria-label={pick(`上一个组件：${previous.name}`, `Previous component: ${previous.name}`)}>{previous.name}</a>
        <a href={`/components/${next.slug}/`} rel="next" aria-label={pick(`下一个组件：${next.name}`, `Next component: ${next.name}`)}>{next.name}</a>
      </nav>
      <p className="docs-meta"><a href="/components/">{pick('← 返回组件目录', '← All components')}</a></p>
    </>
  )
}

export default function ComponentPage({ slug }: { slug: string }) {
  const { locale, pick } = useI18n()
  const rawDoc = getComponentDoc(slug)
  const doc = rawDoc ? localizeComponentDoc(rawDoc, locale) : undefined
  if (!doc) {
    return (
      <DocsLayout active="components">
        <p className="docs-kicker">COMPONENTS</p>
        <h1 className="docs-h1">{pick('未知组件', 'Unknown component')}</h1>
        <p role="alert">
          {pick(
            <>没有找到“{slug}”的文档。请在<a href="/components/">组件目录</a>中按名称查找。</>,
            <>No docs found for “{slug}”. Browse the <a href="/components/">components list</a> instead.</>,
          )}
        </p>
      </DocsLayout>
    )
  }
  return (
    <DocsLayout active="components">
      <ComponentArticle doc={doc} />
    </DocsLayout>
  )
}
