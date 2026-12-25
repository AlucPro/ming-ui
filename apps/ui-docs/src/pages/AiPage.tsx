import DocsLayout from '../components/DocsLayout'
import Section from '../components/Section'
import CodeView from '../components/CodeView'

export default function AiPage() {
  return (
    <DocsLayout active="ai">
      <h1 className="docs-h1">AI 指南</h1>
      <p className="docs-lede">让代码助手帮你写页面时，先告诉它项目能用哪些组件。把下面的文件和需求一起发给它。</p>
      <Section id="files" title="下载参考文件">
        <ul>
          <li><a href="/ai.md" download>使用指南</a>　如何选择组件、处理输入和管理焦点。</li>
          <li><a href="/components.json" download>组件清单</a>　组件名、参数、状态和示例链接。</li>
          <li><a href="/tokens.json" download>主题变量</a>　颜色、字号、行距和间距。</li>
          <li><a href="/changelog.md" download>版本记录</a>　核对示例与项目使用的版本。</li>
        </ul>
      </Section>
      <Section id="prompt" title="示例需求">
        <CodeView name="prompt" label="任务列表" code={`请用 Ming UI 0.2.0 做一个可搜索的任务列表。
先检查项目能否导入 @alucpro/ming-ui-react。
如果可以，用 SearchField 搜索任务名，ListRow 显示任务和状态。
加载失败时用 Notice 提供重试按钮，保留搜索词和上次结果。
如果没有 React 组件包，用原生 HTML 和 ming-ui.css。
不要添加新的依赖。请验证清空搜索和键盘操作。`} />
        <p>想先看看交互效果？打开<a href="/patterns/#scenario-macos">任务列表</a>，搜索 Check，再按 Tab 和 Enter。</p>
      </Section>
    </DocsLayout>
  )
}
