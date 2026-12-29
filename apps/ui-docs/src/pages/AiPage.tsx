import DocsLayout, { VERSION } from '../components/DocsLayout'
import Section from '../components/Section'
import CodeView from '../components/CodeView'
import { useI18n } from '../lib/i18n'

export default function AiPage() {
  const { pick } = useI18n()
  return (
    <DocsLayout active="ai">
      <h1 className="docs-h1">{pick('AI 指南', 'AI guide')}</h1>
      <p className="docs-lede">
        {pick(
          '先核对项目里的 Ming UI 版本。把相应版本的使用指南和组件清单交给代码助手，再告诉它你要做的页面和用户要完成的操作。',
          'Check which Ming UI version your project installs first. Hand your coding assistant the matching guide and component manifest, then describe the page and the task users need to finish.',
        )}
      </p>
      <Section id="files" title={pick('下载参考文件', 'Reference files')}>
        <ul>
          <li><a href="/ai.md" download>{pick('使用指南', 'Integration guide')}</a>{'　'}{pick('查组件用法，检查页面样式、提示语和键盘操作。', 'Component usage, copy rules, and keyboard checks.')}</li>
          <li><a href="/components.json" download>{pick('组件清单', 'Component manifest')}</a>{'　'}{pick('查组件名、参数、状态和示例链接。', 'Names, props, states, and example links.')}</li>
          <li><a href="/tokens.json" download>{pick('主题变量', 'Design tokens')}</a>{'　'}{pick('查颜色、字号、行高和间距。', 'Colors, font sizes, line heights, and spacing.')}</li>
          <li><a href="/changelog.md" download>{pick('版本记录', 'Changelog')}</a>{'　'}{pick('升级前查看改动。', 'Check what changed before upgrading.')}</li>
        </ul>
      </Section>
      <Section id="review" title={pick('检查生成的页面', 'Reviewing generated UI')}>
        <p>
          {pick(
            '对照组件示例，看看字号、留白、分隔线和焦点样式是否一致。搜索框旁要写明能搜什么，刷新失败时要告诉用户还能做什么。',
            'Compare type size, spacing, rules, and focus rings against the examples. Label what a search field matches, and tell users what they can do next when a refresh fails.',
          )}
        </p>
        <p>
          {pick(
            '搜一个不存在的任务，清空搜索后直接打字，确认焦点回到了输入框。再模拟断网，检查列表和搜索词是否保留。网络刚恢复时，别把旧数据标成“已更新”。',
            'Search for a task that does not exist, clear it, and start typing to confirm focus stayed in the field. Go offline and verify the list and query remain. Do not label stale rows as updated until a retry succeeds.',
          )}
        </p>
      </Section>
      <Section id="prompt" title={pick('示例需求', 'Sample prompt')}>
        <CodeView
          name="prompt"
          label={pick('任务列表', 'Task list')}
          code={pick(
            `请用 Ming UI ${VERSION} 做一个可搜索的任务列表。
沿用项目的主题和列表样式，不要添加依赖。
如果已安装 @alucpro/ming-ui-react，用 SearchField 搜任务名，用 ListRow 显示任务和状态。
刷新失败时用 Notice 提供重试按钮，保留搜索词和上次结果。
没有 React 组件包时，用原生 HTML 和 ming-ui.css 实现相同的操作。
没有匹配项时可以一键清空搜索。请用键盘验证，清空后应该能直接输入新的搜索词。`,
            `Build a searchable task list with Ming UI ${VERSION}.
Reuse the project theme and list styles without adding dependencies.
If @alucpro/ming-ui-react is installed, use SearchField for task names and ListRow for rows and status.
On refresh failure, render a Notice with a Retry button while keeping the query and previous results.
Without the React package, build the same interactions with plain HTML and ming-ui.css.
Provide a clear-search button for empty results and verify with the keyboard that typing resumes immediately.`,
          )}
        />
        <p>
          {pick(
            <>打开<a href="/patterns/#scenario-macos">桌面任务</a>，搜索 <code>Check</code>，按 Tab 再按 Enter 打开第一条任务。按 Esc 后，焦点会回到这一行。</>,
            <>Open <a href="/patterns/#scenario-macos">Desktop tasks</a>, search <code>Check</code>, press Tab then Enter to open the first row. Pressing Esc returns focus to that row.</>,
          )}
        </p>
      </Section>
    </DocsLayout>
  )
}
