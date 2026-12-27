import DocsLayout, { VERSION } from '../components/DocsLayout'
import Section from '../components/Section'
import CodeView from '../components/CodeView'

export default function AiPage() {
  return (
    <DocsLayout active="ai">
      <h1 className="docs-h1">AI 指南</h1>
      <p className="docs-lede">先核对项目里的 Ming UI 版本。把相应版本的使用指南和组件清单交给代码助手，再告诉它你要做的页面和用户要完成的操作。</p>
      <Section id="files" title="下载参考文件">
        <ul>
          <li><a href="/ai.md" download>使用指南</a>　查组件用法，检查页面样式、提示语和键盘操作。</li>
          <li><a href="/components.json" download>组件清单</a>　查组件名、参数、状态和示例链接。</li>
          <li><a href="/tokens.json" download>主题变量</a>　查颜色、字号、行高和间距。</li>
          <li><a href="/changelog.md" download>版本记录</a>　升级前查看改动。</li>
        </ul>
      </Section>
      <Section id="review" title="检查生成的页面">
        <p>对照组件示例，看看字号、留白、分隔线和焦点样式是否一致。搜索框旁要写明能搜什么，刷新失败时要告诉用户还能做什么。</p>
        <p>搜一个不存在的任务，清空搜索后直接打字，确认焦点回到了输入框。再模拟断网，检查列表和搜索词是否保留。网络刚恢复时，别把旧数据标成“已更新”。</p>
      </Section>
      <Section id="prompt" title="示例需求">
        <CodeView name="prompt" label="任务列表" code={`请用 Ming UI ${VERSION} 做一个可搜索的任务列表。
沿用项目的主题和列表样式，不要添加依赖。
如果已安装 @alucpro/ming-ui-react，用 SearchField 搜任务名，用 ListRow 显示任务和状态。
刷新失败时用 Notice 提供重试按钮，保留搜索词和上次结果。
没有 React 组件包时，用原生 HTML 和 ming-ui.css 实现相同的操作。
没有匹配项时可以一键清空搜索。请用键盘验证，清空后应该能直接输入新的搜索词。`} />
        <p>打开<a href="/patterns/#scenario-macos">桌面任务</a>，搜索 <code>Check</code>，按 Tab 再按 Enter 打开第一条任务。按 Esc 后，焦点会回到这一行。</p>
      </Section>
    </DocsLayout>
  )
}
