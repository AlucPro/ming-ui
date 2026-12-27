import DocsLayout, { VERSION } from '../components/DocsLayout'
import Section from '../components/Section'
import CodeView from '../components/CodeView'

const example = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>读书笔记</title>
<link rel="stylesheet" href="ming-ui.css">
<main data-ming-ui="light">
  <article class="ming-prose">
    <h1>读书笔记</h1>
    <p>每周选一段喜欢的文字，记下读到它的时间。</p>
    <details class="ming-disclosure">
      <summary>本周摘录</summary>
      <p>傍晚的光落在书脊上。</p>
    </details>
  </article>
</main>
</html>`

export default function StartPage() {
  return (
    <DocsLayout active="start">
      <h1 className="docs-h1">快速开始</h1>
      <p className="docs-lede">只用 HTML 和 CSS 就能做出下面这页笔记。点开“本周摘录”，看看浏览器自带的折叠效果。</p>
      <Section id="html" title="用 HTML 做一页笔记">
        <div className="docs-example-live">
          <article className="ming-prose" lang="zh-CN">
            <h2>读书笔记</h2>
            <p>每周选一段喜欢的文字，记下读到它的时间。</p>
            <details className="ming-disclosure"><summary>本周摘录</summary><p>傍晚的光落在书脊上。</p></details>
          </article>
        </div>
        <p><a href="/ming-ui.css" download>下载 ming-ui.css</a>。把下面的代码保存为 <code>index.html</code>，与样式表放在同一目录，再用浏览器打开。</p>
        <CodeView code={example} label="index.html" name="quickstart" />
        <p>只想改正文？在外层容器上加 <code>data-ming-ui="light"</code>，在里面的 <code>article</code> 上加 <code>class="ming-prose"</code>。按文章语言设置 <code>lang="zh-CN"</code> 或 <code>lang="en"</code>。</p>
      </Section>
      <Section id="astro" title="在 Astro 里使用">
        <p>把 <code>ming-ui.css</code> 放进 <code>public/</code>，在布局文件的 <code>head</code> 里加入下面这行，再把上例的 <code>main</code> 复制到页面里。</p>
        <CodeView label="布局" code={'<link rel="stylesheet" href="/ming-ui.css">'} name="astro" />
      </Section>
      <Section id="react" title="在 React 里使用">
        <p>如果只需要笔记的排版，继续用下载的样式表，把 JSX 里的 <code>class</code> 改为 <code>className</code> 即可。</p>
        <p>要使用下面的打印按钮，请在已有 React 19.3.1 的项目里安装同一版本的核心包和组件包。</p>
        <CodeView label="npm" name="install" code={`npm install --save-exact @alucpro/ming-ui-core@${VERSION} @alucpro/ming-ui-react@${VERSION}`} />
        <CodeView label="App.tsx" name="react" code={`import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import { Button } from '@alucpro/ming-ui-react'

export default function App() {
  return <main data-ming-ui="light"><Button onClick={() => window.print()}>打印</Button></main>
}`} />
        <p>先导入主题，再导入控件样式。页面里还有文章或代码块时，再导入 <code>@alucpro/ming-ui-core/prose.css</code>。</p>
        <p><a href="/components/">查看组件目录</a> · <a href="/foundations/">更改颜色与字号</a></p>
      </Section>
    </DocsLayout>
  )
}
