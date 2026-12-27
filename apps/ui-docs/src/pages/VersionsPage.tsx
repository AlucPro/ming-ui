import DocsLayout, { VERSION } from '../components/DocsLayout'
import Section from '../components/Section'

export default function VersionsPage() {
  return (
    <DocsLayout active="versions">
      <h1 className="docs-h1">版本记录</h1>
      <Section id="release" title={VERSION}>
        <p>现有组件 API 和主题样式保持不变。</p>
        <ul>
          <li><a href="/start/">快速开始</a>分开介绍了 HTML、Astro 和 React 的用法。<a href="/ai/">AI 指南</a>补充了提示语写法和交互检查步骤。</li>
          <li>仓库里的任务板示例保留了断网前的结果。联网后点 Retry 即可更新，搜索词不会丢失。选中的任务重新出现在搜索结果里时，选中提示也会恢复。</li>
          <li>文档站的页头和浏览器标签页换上了像素猫图标。</li>
        </ul>
        <p><a href="/changelog.md" download>下载变更记录</a></p>
      </Section>
      <Section id="compat" title="升级与兼容性">
        <p>如果项目同时用了核心包和 React 组件包，请一起升级，并提交更新后的锁文件。需要回退时，恢复原来的依赖清单和锁文件，再重新安装。只用了 <code>ming-ui.css</code> 的项目，换回原来的样式表即可。</p>
        <p>样式表不包含字体文件。不同设备上，中英文的字形和换行位置可能略有不同。<a href="/foundations/">查看字体与间距</a>。</p>
        <p>通过原生表单关闭弹窗会触发 <code>onClose</code>。父组件直接把 <code>open</code> 设为 <code>false</code> 时，不会再触发一次。</p>
        <p>React 示例使用 React 19。普通 HTML 页面只需加载样式表，折叠内容和选择框都能用浏览器自带的交互。</p>
      </Section>
    </DocsLayout>
  )
}
