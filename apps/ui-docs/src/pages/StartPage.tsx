import DocsLayout from '../components/DocsLayout'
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
      <p className="docs-lede">下载一份 CSS，就能给现有网页加上 Ming UI。下面的读书笔记只用 HTML，点开「本周摘录」试试。</p>
      <Section id="html" title="用 HTML 做一页笔记">
        <div className="docs-example-live">
          <article className="ming-prose" lang="zh-CN">
            <h2>读书笔记</h2>
            <p>每周选一段喜欢的文字，记下读到它的时间。</p>
            <details className="ming-disclosure"><summary>本周摘录</summary><p>傍晚的光落在书脊上。</p></details>
          </article>
        </div>
        <p><a href="/ming-ui.css" download>下载 ming-ui.css</a>，把下面的代码保存为同一文件夹里的 <code>index.html</code>，用浏览器打开。</p>
        <CodeView code={example} label="index.html" name="quickstart" />
        <p>只想改变一段内容的样式？给包住它的元素加上 <code>data-ming-ui="light"</code>。正文再加 <code>ming-prose</code>，其余页面保持原样。</p>
      </Section>
      <Section id="astro" title="在 Astro 里使用">
        <p>把样式表放到 <code>public</code> 目录，在布局的 head 里加入下面这行。把上例的 main 部分放到页面里即可。</p>
        <CodeView label="布局" code={'<link rel="stylesheet" href="/ming-ui.css">'} name="astro" />
      </Section>
      <Section id="react" title="在 React 里使用">
        <p>在 JSX 中把 <code>class</code> 换成 <code>className</code>。页面加载同一份 CSS 后，就能使用 HTML 示例。</p>
        <p>在使用 React 19.3.1 的项目里，安装同一版本的样式包和组件包。把下面的样式导入放在应用入口。</p>
        <CodeView label="npm" name="install" code="npm install --save-exact @alucpro/ming-ui-core@0.2.0 @alucpro/ming-ui-react@0.2.0" />
        <CodeView label="App.tsx" name="react" code={`import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import { Button } from '@alucpro/ming-ui-react'

export default function App() {
  return <main data-ming-ui="light"><Button onClick={() => window.print()}>打印</Button></main>
}`} />
        <p><a href="/components/">查看组件目录</a> · <a href="/foundations/">更改颜色与字号</a></p>
      </Section>
    </DocsLayout>
  )
}
