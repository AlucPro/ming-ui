import DocsLayout, { VERSION } from '../components/DocsLayout'
import Section from '../components/Section'

export default function VersionsPage() {
  return (
    <DocsLayout active="versions">
      <h1 className="docs-h1">版本记录</h1>
      <Section id="release" title={VERSION}>
        <p>这一版提供浅色主题、15 个组件示例和三种组合用法。<a href="/start/">快速开始</a>里有一份可以直接保存的 HTML 页面。</p>
        <p>弹窗通过原生表单关闭时也会触发 <code>onClose</code>。如果由父组件把 <code>open</code> 设为 false，则不会再次通知。</p>
        <p><a href="/changelog.md" download>下载变更记录</a></p>
      </Section>
      <Section id="compat" title="兼容性">
        <p>样式表不包含字体文件。不同设备上，中英文的字形和换行位置可能略有不同。<a href="/foundations/">查看字体与间距</a>。</p>
        <p>React 示例使用 React 19。普通 HTML 页面只需加载样式表，折叠内容和选择框都能用浏览器自带的交互。</p>
      </Section>
    </DocsLayout>
  )
}
