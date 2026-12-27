import { useMemo } from 'react'
import DocsLayout from '../components/DocsLayout'
import Section from '../components/Section'
import { contrastRatio, formatRatio } from '../lib/contrast'
import { FALLBACK_COLORS, findToken, flattenTokens } from '../lib/tokens'
import type { FlatTokens } from '../lib/tokens'
import { useFetchText } from '../lib/useFetchText'

const COLOR_ROLES: Array<{ token: string; role: string; use: string }> = [
  { token: 'surface', role: '背景', use: '页面、卡片和弹窗的底色' },
  { token: 'text', role: '主要文字', use: '正文、标题、正文链接默认色' },
  { token: 'text-muted', role: '次要文字', use: '图片说明、文章署名' },
  { token: 'text-meta', role: '附注', use: '表格说明、列表行尾的状态' },
  { token: 'rule-strong', role: '主要分隔线', use: '页眉和表头的下边线' },
  { token: 'rule', role: '分隔线', use: '用于区分列表行' },
  { token: 'border-field', role: '选择框边框', use: '下拉选择框和紧凑搜索框' },
  { token: 'border-field-admin', role: '搜索框边框', use: '常规搜索框' },
  { token: 'action', role: '主操作底色', use: '主要按钮的背景' },
  { token: 'on-action', role: '主操作文字', use: '主要按钮上的文字' },
  { token: 'accent', role: '强调色', use: '链接和按钮的悬停颜色' },
  { token: 'focus', role: '焦点', use: '2px 焦点外框' },
  { token: 'surface-code', role: '代码底色', use: '代码块和行内代码' },
  { token: 'surface-hover', role: '悬停底色', use: '模块菜单的悬停背景' },
  { token: 'error', role: '错误提示', use: '操作失败时显示的文字' },
  { token: 'destructive', role: '危险操作', use: '删除等难以撤销的操作' },
  { token: 'disabled-action', role: '禁用主按钮底色', use: '按钮停用后保留白色文字' },
  { token: 'backdrop', role: '弹窗遮罩', use: '弹窗背后的半透明背景' },
]

type ContrastKind = 'text' | 'ui' | 'decor'

const CONTRAST_PAIRS: Array<{ id: string; fg: string; bg: string; kind: ContrastKind; label: string }> = [
  { id: 'text-on-surface', fg: 'text', bg: 'surface', kind: 'text', label: '正文 / 页面' },
  { id: 'text-muted-on-surface', fg: 'text-muted', bg: 'surface', kind: 'text', label: '次要文字 / 页面' },
  { id: 'text-meta-on-surface', fg: 'text-meta', bg: 'surface', kind: 'text', label: '附注 / 页面' },
  { id: 'text-on-surface-code', fg: 'text', bg: 'surface-code', kind: 'text', label: '正文 / 代码底' },
  { id: 'text-muted-on-surface-code', fg: 'text-muted', bg: 'surface-code', kind: 'text', label: '次要文字 / 代码底' },
  { id: 'accent-on-surface', fg: 'accent', bg: 'surface', kind: 'text', label: '链接强调 / 页面' },
  { id: 'accent-on-surface-code', fg: 'accent', bg: 'surface-code', kind: 'text', label: '链接强调 / 代码底' },
  { id: 'error-on-surface', fg: 'error', bg: 'surface', kind: 'text', label: '错误提示 / 页面' },
  { id: 'destructive-on-surface', fg: 'destructive', bg: 'surface', kind: 'text', label: '危险操作 / 页面' },
  { id: 'on-action-on-action', fg: 'on-action', bg: 'action', kind: 'text', label: '主按钮文字 / 主按钮底' },
  { id: 'on-action-on-disabled-action', fg: 'on-action', bg: 'disabled-action', kind: 'text', label: '已停用的主按钮文字 / 按钮底色' },
  { id: 'border-field-on-surface', fg: 'border-field', bg: 'surface', kind: 'ui', label: '选择框边框 / 页面' },
  { id: 'border-field-admin-on-surface', fg: 'border-field-admin', bg: 'surface', kind: 'ui', label: '搜索框边框 / 页面' },
  { id: 'focus-on-surface', fg: 'focus', bg: 'surface', kind: 'ui', label: '焦点外框 / 页面' },
  { id: 'rule-on-surface', fg: 'rule', bg: 'surface', kind: 'decor', label: '细线 / 页面（仅装饰）' },
]

const DEFAULT_SPACE = [4, 8, 12, 16, 20, 24, 32]

function fallbackFor(token: string): string {
  return FALLBACK_COLORS[token] ?? '#000'
}

function requirementLabel(kind: ContrastKind): string {
  if (kind === 'text') return '≥ 4.5:1'
  if (kind === 'ui') return '≥ 3:1'
  return '仅装饰'
}

function fontStack(flat: FlatTokens, key: 'mono' | 'zh' | 'ui', fallback: string): string {
  const matches = Object.entries(flat)
    .filter(([path]) => {
      const segments = path.split('.').map((part) => part.toLowerCase())
      return segments[segments.length - 1] === key && segments.some((part) => part.includes('font'))
    })
    .sort((a, b) => a[0].length - b[0].length)
  return matches[0]?.[1] ?? fallback
}

export default function FoundationsPage() {
  const tokenState = useFetchText('/tokens.json')
  const flat = useMemo<FlatTokens>(() => {
    if (!tokenState.text) return {}
    try {
      return flattenTokens(JSON.parse(tokenState.text) as unknown)
    } catch {
      return {}
    }
  }, [tokenState.text])

  const valueFor = (token: string): string => findToken(flat, token, fallbackFor(token))
  const spaceValues = useMemo(() => {
    const found = Array.from(
      new Set(
        Object.entries(flat)
          .filter(([path]) => /(^|\.)spacing\.\d+$/.test(path) || /(^|\.)space\.\d+$/.test(path))
          .map(([, value]) => parseFloat(value))
          .filter((value) => Number.isFinite(value) && value > 0 && value <= 96),
      ),
    ).sort((a, b) => a - b)
    return found.length >= 3 ? found : DEFAULT_SPACE
  }, [flat])
  const tokensState = tokenState.loading ? 'loading' : tokenState.error ? 'error' : 'ready'
  const monoStack = fontStack(flat, 'mono', '"Study Mono", ui-monospace, "SFMono-Regular", Menlo, monospace')
  const zhStack = fontStack(flat, 'zh', '"Study Mono", "Blog WenKai", "Kaiti SC", KaiTi, serif')

  return (
    <DocsLayout active="foundations">
      <nav className="docs-crumbs" aria-label="面包屑">
        <a href="/">首页</a> <span aria-hidden="true">/</span> <span aria-current="page">主题基础</span>
      </nav>
      <h1 className="docs-h1">主题基础</h1>
      <div className="docs-body docs-intro">
        <p>
          想改链接颜色，或看看中文正文用了多大的字号？下面列出了浅色主题的默认值，也可以<a href="/tokens.json" download>下载 tokens.json</a>。
        </p>
      </div>

      <div data-tokens-state={tokensState} data-testid="tokens-state">
        {tokensState === 'loading' ? <p className="docs-meta">正在加载主题…</p> : null}
        {tokensState === 'error' ? (
          <p className="docs-note docs-note--warn" role="alert">
            主题文件没有加载成功。下面显示的是备用值，请刷新页面重试。
          </p>
        ) : null}
      </div>

      <Section id="palette" title="颜色与用途">
        <p>
          在带有 <code>data-ming-ui="light"</code> 的容器内，可以按用途覆盖 <code>--ming-</code> 变量。
          例如，链接悬停时的文字和焦点框默认用同一种蓝色。只改 <code>--ming-focus</code>，链接颜色不变。
        </p>
        <div className="docs-swatches" data-testid="palette">
          {COLOR_ROLES.map(({ token, role, use }) => (
            <div className="docs-swatch" data-token={token} key={token} title={use}>
              <span
                className="docs-chip"
                data-chip={token}
                aria-hidden="true"
                style={{ background: `var(--ming-${token}, ${fallbackFor(token)})` }}
              />
              <span className="docs-swatch-text">
                <b>--ming-{token}</b>
                <span>{role} · {valueFor(token)}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="docs-meta">
          弹窗背后的半透明遮罩使用 <code>--ming-backdrop</code>。它会透出页面底色。
        </p>
      </Section>

      <Section id="contrast" title="颜色对比度">
        <p>
          普通文字与背景的对比度目标为 <strong>4.5:1</strong> 以上，控件边框和焦点框为 <strong>3:1</strong> 以上。
          <code>--ming-rule</code> 颜色较浅，适合分隔列表行，不适合画输入框或显示文字。
        </p>
        <div className="docs-table-wrap" role="region" aria-label="颜色对比度表" tabIndex={0}>
          <table className="docs-table" data-testid="contrast-table">
            <caption className="docs-sr-only">色值组合、目标与实际对比度</caption>
            <thead>
              <tr>
                <th scope="col">组合</th>
                <th scope="col">样本</th>
                <th scope="col">目标</th>
                <th scope="col">计算值</th>
                <th scope="col">判定</th>
              </tr>
            </thead>
            <tbody>
              {CONTRAST_PAIRS.map((pair) => {
                const foreground = valueFor(pair.fg)
                const background = valueFor(pair.bg)
                const ratio = contrastRatio(foreground, background)
                const need = pair.kind === 'text' ? 4.5 : pair.kind === 'ui' ? 3 : null
                const pass = need === null ? true : ratio !== null && ratio >= need
                return (
                  <tr key={pair.id} data-contrast={pair.id} data-fg={pair.fg} data-bg={pair.bg}>
                    <th scope="row">{pair.label}<br /><code>{pair.fg}</code> / <code>{pair.bg}</code></th>
                    <td>
                      <span
                        className="docs-contrast-sample"
                        data-contrast-sample=""
                        style={{
                          color: `var(--ming-${pair.fg}, ${fallbackFor(pair.fg)})`,
                          background: `var(--ming-${pair.bg}, ${fallbackFor(pair.bg)})`,
                        }}
                      >
                        Aa 正文
                      </span>
                    </td>
                    <td>{requirementLabel(pair.kind)}</td>
                    <td>
                      <span className="docs-contrast-value" data-contrast-value="">
                        {formatRatio(ratio)}
                      </span>
                    </td>
                    <td>
                      <span className={pass ? 'docs-contrast-pass' : 'docs-contrast-fail'} data-contrast-pass={pass ? 'true' : 'false'}>
                        {need === null ? '仅装饰' : pass ? '通过' : '未通过'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="docs-note">
          表格按主题文件里的色值计算对比度，半透明颜色会先与背景混合。改过主题后，请用项目里的实际颜色重新检查。
        </p>
      </Section>

      <Section id="typography" title="中英文字号与行距">
        <p>
          给 <code>.ming-prose</code> 标明语言。中文用 <code>lang="zh-CN"</code>，行距稍宽，英文用 <code>lang="en"</code>，采用等宽字体。屏幕宽度不超过 660px 时，正文缩小 1px，标题字号不变。
        </p>
        <div className="docs-type-sample">
          <p className="docs-type-label">英文正文 · 行高 1.45</p>
          <div className="ming-prose" lang="en">
            <p data-type-sample="en-body">
              We left the hut before dawn. By the time we reached the <strong>ridge</strong>, the fog had lifted.
              We stopped for breakfast and compared <a className="ming-link" href="/patterns/#scenario-blog">trail notes</a>.
            </p>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">中文正文 · 行高 1.82</p>
          <div className="ming-prose" lang="zh-CN">
            <p data-type-sample="zh-body">
              天还没亮，我们就出了木屋。爬上<strong>山脊</strong>时，雾已经散了。坐下来吃早饭，我看了一眼手表，屏幕上写着
              <span lang="en"> 06:42 / 3.8 km</span>。
            </p>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">英文标题 · 28 / 21 / 17px</p>
          <div className="ming-prose" lang="en">
            <div data-type-sample="en-h1">A quiet morning</div>
            <div data-type-sample="en-h2">The west path</div>
            <div data-type-sample="en-h3">What we packed</div>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">中文标题 · 30 / 23 / 19px</p>
          <div className="ming-prose" lang="zh-CN">
            <div data-type-sample="zh-h1">雨后的山脊</div>
            <div data-type-sample="zh-h2">路线与笔记</div>
            <div data-type-sample="zh-h3">清晨出发</div>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">普通按钮沿用外层容器的字体和字号</p>
          <button type="button" className="ming-button ming-button--plain" data-type-sample="ui-control">Save draft</button>
        </div>
        <div className="docs-table-wrap" role="region" aria-label="字号与行高表" tabIndex={0}>
          <table className="docs-table docs-table--compact" data-testid="type-table">
            <caption className="docs-sr-only">中英文字号与行距规格</caption>
            <thead>
              <tr><th scope="col">用途</th><th scope="col">大于 660px</th><th scope="col">≤660px</th><th scope="col">字重</th><th scope="col">行高</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">英文正文、行内代码</th><td>16px</td><td>15px</td><td>300</td><td>1.45</td></tr>
              <tr><th scope="row">中文正文</th><td>18px</td><td>17px</td><td>300</td><td>1.82</td></tr>
              <tr><th scope="row">英文标题 H1 / H2 / H3</th><td>28 / 21 / 17px</td><td>不变</td><td>500</td><td>1.3</td></tr>
              <tr><th scope="row">中文标题 H1 / H2 / H3</th><td>30 / 23 / 19px</td><td>不变</td><td>300</td><td>1.4</td></tr>
              <tr><th scope="row">工具栏、行尾状态</th><td>14 / 13px</td><td>13 / 12px</td><td>500 / 400</td><td>1.45</td></tr>
              <tr><th scope="row">操作行标题、时间</th><td>17 / 12px</td><td>不变</td><td>300</td><td>1.45</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="spacing" title="间距与布局">
        <p>
          列表行之间用 1px 细线隔开。工具栏里的按钮相隔 12px，下面留出 16px。下方的刻度取自 <code>tokens.json</code> 的 <code>spacing</code>。
        </p>
        <ul className="docs-space-list" aria-label="间距刻度">
          {spaceValues.map((value) => (
            <li key={value} data-space={value}>
              <span className="docs-space-label">{value}px</span>
              <span className="docs-space-bar" style={{ width: `${value * 6}px` }} aria-hidden="true" />
              <span>{value === 4 ? '最小刻度' : value === 12 ? '工具栏间隔' : value === 16 ? '工具栏下留白' : value === 18 ? '操作行上下' : value === 32 ? '区块留白' : '刻度'}</span>
            </li>
          ))}
        </ul>
        <div className="docs-table-wrap" role="region" aria-label="布局与密度规格表" tabIndex={0}>
          <table className="docs-table docs-table--compact" data-testid="layout-table">
            <caption className="docs-sr-only">布局、密度与滚动规格</caption>
            <thead>
              <tr><th scope="col">区域</th><th scope="col">规格</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">阅读容器</th><td>在外层容器上设置 <code>max-width: var(--ming-prose-max)</code>，把行宽限制在 76ch 以内。正文样式本身不限制宽度。</td></tr>
              <tr><th scope="row">目录列</th><td>日期占 6ch，右侧留 1ch，标题占余下的宽度。省略日期时，标题独占一行。</td></tr>
              <tr><th scope="row">管理工具栏</th><td>上方留 18px，下方留 16px。工具栏固定在顶部时，按换行后的高度预留空间，避免挡住内容。</td></tr>
              <tr><th scope="row">操作行</th><td>行按钮上下各留 18px。桌面任务示例的紧凑模式改为各 7px，按钮高度至少 44px。</td></tr>
              <tr><th scope="row">任务列表</th><td>时间放在任务名下方，状态靠右。窄屏下空间不足时，状态可以换到下一行。</td></tr>
              <tr><th scope="row">弹窗</th><td>默认宽度为 <code>min(420px, 92vw)</code>，宽版为 <code>min(730px, 94vw)</code>。两者最高都是 <code>85dvh</code>，内容过长时在弹窗内滚动。</td></tr>
            </tbody>
          </table>
        </div>
        <p className="docs-meta">打开<a href="/patterns/#scenario-macos">桌面任务</a>，勾选 Compact spacing，比较同一屏能显示多少条任务。</p>
      </Section>

      <Section id="focus" title="焦点、链接与禁用">
        <p>
          焦点框宽 <strong>2px</strong>，与控件相隔 <strong>3px</strong>。如果控件在滚动区边缘，请留出足够的空间，让整个外框都能看见。
          链接的下划线默认宽 1px。鼠标悬停或键盘聚焦时，链接变成强调色，下划线加粗到 2px。
        </p>
        <div className="docs-focus-demo">
          <a className="ming-link" href="#focus" data-focus-sample="link">Focusable link</a>
          <button type="button" className="ming-button ming-button--primary" data-focus-sample="button">Save draft</button>
          <button type="button" className="ming-button ming-button--plain" data-focus-sample="plain">Preview</button>
          <button type="button" className="ming-button ming-button--primary" disabled data-focus-sample="disabled">Unavailable</button>
          <button type="button" className="ming-filter" aria-pressed="true" data-focus-sample="filter">Posts</button>
        </div>
        <p className="docs-meta">
          按 Tab 向后移动，按 Shift+Tab 返回。焦点会跳过已停用的 Unavailable 按钮。
        </p>
      </Section>

      <Section id="fonts" title="字体与回退">
        <p>
          浏览器从左到右选择可用字体。如果某个字没有对应的字形，会继续尝试下一种字体。
        </p>
        <div className="docs-type-sample">
          <p className="docs-type-label">英文正文的候选字体</p>
          <p className="docs-font-demo" data-font-sample="mono" lang="en" style={{ fontFamily: `var(--ming-font-mono, ${monoStack})` }}>
            Trail log 0123456789 — 10:24 / 3.8 km
          </p>
          <p className="docs-meta"><code>{monoStack}</code></p>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">中文正文与标题的候选字体</p>
          <p className="docs-font-demo" data-font-sample="zh" lang="zh-CN" style={{ fontFamily: `var(--ming-font-zh, ${zhStack})` }}>
            雨后的山脊。试试看，你的设备能显示龘、𠀋、鬱、𪚥和 🙂 吗？
          </p>
          <p className="docs-meta"><code>{zhStack}</code></p>
        </div>
        <ul>
          <li>样式表不附带字体文件。如果想使用指定字体，请在自己的页面中加载。</li>
          <li>主题关闭了合成粗体和连字。<a href="/components/prose/">正文示例</a>里，中文用点状下划线表示强调，英文则把字重调到 500。</li>
        </ul>
      </Section>

      <Section id="isolation" title="限定样式范围">
        <p>
          只给文章套用主题时，在文章的外层容器上加 <code>data-ming-ui="light"</code>。整页使用时，把属性放在 <code>html</code> 上。弹窗也要放在主题范围内。
        </p>
        <p className="docs-meta">
          <a href="/components/">查看组件示例</a> · <a href="/components.json" download>下载组件清单</a>
        </p>
      </Section>

      <nav className="docs-pager" aria-label="文档翻页">
        <a href="/start/" rel="prev">快速开始</a>
        <a href="/components/" rel="next">组件目录</a>
      </nav>
    </DocsLayout>
  )
}
