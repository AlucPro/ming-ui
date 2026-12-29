import DocsLayout, { VERSION } from '../components/DocsLayout'
import Section from '../components/Section'
import CodeView from '../components/CodeView'
import { useI18n } from '../lib/i18n'

const exampleZh = `<!doctype html>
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

const exampleEn = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Reading notes</title>
<link rel="stylesheet" href="ming-ui.css">
<main data-ming-ui="light">
  <article class="ming-prose">
    <h1>Reading notes</h1>
    <p>Pick one passage each week and note when you read it.</p>
    <details class="ming-disclosure">
      <summary>This week</summary>
      <p>Evening light fell across the spines.</p>
    </details>
  </article>
</main>
</html>`

export default function StartPage() {
  const { locale, pick } = useI18n()
  return (
    <DocsLayout active="start">
      <h1 className="docs-h1">{pick('快速开始', 'Quick start')}</h1>
      <p className="docs-lede">
        {pick(
          '只用 HTML 和 CSS 就能做出下面这页笔记。点开“本周摘录”，看看浏览器自带的折叠效果。',
          'Plain HTML and CSS are enough for the page below. Open the disclosure to see the built-in browser toggle.',
        )}
      </p>
      <Section id="html" title={pick('用 HTML 做一页笔记', 'A notes page in HTML')}>
        <div className="docs-example-live">
          {locale === 'en' ? (
            <article className="ming-prose" lang="en">
              <h2>Reading notes</h2>
              <p>Pick one passage each week and note when you read it.</p>
              <details className="ming-disclosure"><summary>This week</summary><p>Evening light fell across the spines.</p></details>
            </article>
          ) : (
            <article className="ming-prose" lang="zh-CN">
              <h2>读书笔记</h2>
              <p>每周选一段喜欢的文字，记下读到它的时间。</p>
              <details className="ming-disclosure"><summary>本周摘录</summary><p>傍晚的光落在书脊上。</p></details>
            </article>
          )}
        </div>
        <p>
          {pick(
            <><a href="/ming-ui.css" download>下载 ming-ui.css</a>。把下面的代码保存为 <code>index.html</code>，与样式表放在同一目录，再用浏览器打开。</>,
            <><a href="/ming-ui.css" download>Download ming-ui.css</a>, save the snippet below as <code>index.html</code> next to it, and open the file in a browser.</>,
          )}
        </p>
        <CodeView code={pick(exampleZh, exampleEn)} label="index.html" name="quickstart" />
        <p>
          {pick(
            <>只想改正文？在外层容器上加 <code>data-ming-ui="light"</code>，在里面的 <code>article</code> 上加 <code>class="ming-prose"</code>。按文章语言设置 <code>lang="zh-CN"</code> 或 <code>lang="en"</code>。</>,
            <>Only styling an article? Put <code>data-ming-ui="light"</code> on the wrapper and <code>class="ming-prose"</code> on the <code>article</code>. Set <code>lang="zh-CN"</code> or <code>lang="en"</code> to match the text.</>,
          )}
        </p>
      </Section>
      <Section id="astro" title={pick('在 Astro 里使用', 'With Astro')}>
        <p>
          {pick(
            <>把 <code>ming-ui.css</code> 放进 <code>public/</code>，在布局文件的 <code>head</code> 里加入下面这行，再把上例的 <code>main</code> 复制到页面里。</>,
            <>Put <code>ming-ui.css</code> in <code>public/</code>, add the line below to your layout <code>head</code>, and copy the <code>main</code> element into a page.</>,
          )}
        </p>
        <CodeView label={pick('布局', 'Layout')} code={'<link rel="stylesheet" href="/ming-ui.css">'} name="astro" />
      </Section>
      <Section id="react" title={pick('在 React 里使用', 'With React')}>
        <p>
          {pick(
            <>如果只需要笔记的排版，继续用下载的样式表，把 JSX 里的 <code>class</code> 改为 <code>className</code> 即可。</>,
            <>If you only need article styling, keep the single stylesheet and change <code>class</code> to <code>className</code> in JSX.</>,
          )}
        </p>
        <p>
          {pick(
            '要使用下面的打印按钮，请在已有 React 19.3.1 的项目里安装同一版本的核心包和组件包。',
            'To use the print button below, install both packages at the same version in a React 19.3.1 project.',
          )}
        </p>
        <CodeView label="npm" name="install" code={`npm install --save-exact @alucpro/ming-ui-core@${VERSION} @alucpro/ming-ui-react@${VERSION}`} />
        <CodeView
          label="App.tsx"
          name="react"
          code={pick(
            `import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import { Button } from '@alucpro/ming-ui-react'

export default function App() {
  return <main data-ming-ui="light"><Button onClick={() => window.print()}>打印</Button></main>
}`,
            `import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import { Button } from '@alucpro/ming-ui-react'

export default function App() {
  return <main data-ming-ui="light"><Button onClick={() => window.print()}>Print</Button></main>
}`,
          )}
        />
        <p>
          {pick(
            <>先导入主题，再导入控件样式。页面里还有文章或代码块时，再导入 <code>@alucpro/ming-ui-core/prose.css</code>。</>,
            <>Import the theme first, then controls. Add <code>@alucpro/ming-ui-core/prose.css</code> when the page includes articles or code blocks.</>,
          )}
        </p>
        <p><a href="/components/">{pick('查看组件目录', 'Browse components')}</a> · <a href="/foundations/">{pick('更改颜色与字号', 'Colors & type')}</a></p>
      </Section>
    </DocsLayout>
  )
}
