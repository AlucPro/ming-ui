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
          <li><a href="/ai.md" download>使用指南</a>　组件用法、视觉与文案规则、交互完整性检查。</li>
          <li><a href="/components.json" download>组件清单</a>　组件名、参数、状态和示例链接。</li>
          <li><a href="/tokens.json" download>主题变量</a>　颜色、字号、行距和间距。</li>
          <li><a href="/changelog.md" download>版本记录</a>　核对示例与项目使用的版本。</li>
        </ul>
      </Section>
      <Section id="review" title="检查生成的页面">
        <p>对照同类组件，核对字号、留白、分隔线和焦点样式。检查搜索提示是否写清可搜的字段，错误信息是否说明还能做什么。</p>
        <p>试着搜一个不存在的任务。清空搜索后，能直接继续输入吗？网络恢复但列表还没更新时，页面有没有误报成功？</p>
      </Section>
      <Section id="prompt" title="示例需求">
        <CodeView name="prompt" label="任务列表" code={`请用 Ming UI 0.2.0 做一个可搜索的任务列表。
先检查项目能否导入 @alucpro/ming-ui-react。
如果可以，用 SearchField 搜索任务名，ListRow 显示任务和状态。
沿用现有主题和列表样式。没有匹配项时提供清空搜索的入口，清空后焦点回到搜索框。
刷新失败时用 Notice 提供重试按钮，保留搜索词和上次结果。
如果没有 React 组件包，用原生 HTML 和 ming-ui.css。
不要添加新的依赖。请验证清空搜索和键盘操作。`} />
        <p>想先看看交互效果？打开<a href="/patterns/#scenario-macos">任务列表</a>，搜索 Check，再按 Tab 和 Enter。</p>
      </Section>
    </DocsLayout>
  )
}
