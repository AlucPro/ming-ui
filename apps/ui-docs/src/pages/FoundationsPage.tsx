import { useMemo } from 'react'
import DocsLayout from '../components/DocsLayout'
import Section from '../components/Section'
import { contrastRatio, formatRatio } from '../lib/contrast'
import { FALLBACK_COLORS, findToken, flattenTokens } from '../lib/tokens'
import type { FlatTokens } from '../lib/tokens'
import { useFetchText } from '../lib/useFetchText'

const COLOR_ROLES: Array<{ token: string; role: string; use: string }> = [
  { token: 'surface', role: '页面与卡片底色', use: '页面、卡片、浮层内容底' },
  { token: 'text', role: '主要文字', use: '正文、标题、正文链接默认色' },
  { token: 'text-muted', role: '次要文字', use: '阅读元信息、网站说明' },
  { token: 'text-meta', role: '附注', use: '控制台附注、时间、状态时间' },
  { token: 'rule-strong', role: '强分隔线', use: '目录结构线、页眉、表头下边线' },
  { token: 'rule', role: '细线（装饰）', use: '后台行间线、卡片分隔；只作分隔' },
  { token: 'border-field', role: '目录/管理输入边界', use: '输入框、选择框、次要按钮边界' },
  { token: 'border-field-admin', role: '后台输入边界', use: '表单边框' },
  { token: 'action', role: '主操作底色', use: 'primary 按钮实底' },
  { token: 'on-action', role: '主操作文字', use: 'primary 按钮白字' },
  { token: 'accent', role: '强调/悬停', use: '链接悬停、选中下划线、进行中' },
  { token: 'focus', role: '焦点', use: '2px 焦点外框' },
  { token: 'surface-code', role: '代码/说明底色', use: '代码块、行内代码、提示底' },
  { token: 'surface-hover', role: '行悬停底色', use: '列表行悬停背景' },
  { token: 'error', role: '错误文案', use: '失败提示文字与危险标签' },
  { token: 'destructive', role: '危险操作', use: 'danger 按钮与危险强调' },
  { token: 'disabled-action', role: '禁用主按钮底色', use: '配白字；“禁用”不承担可用操作' },
  { token: 'backdrop', role: '模态遮罩', use: '模态背景（半透明黑）' },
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
  { id: 'error-on-surface', fg: 'error', bg: 'surface', kind: 'text', label: '错误文案 / 页面' },
  { id: 'destructive-on-surface', fg: 'destructive', bg: 'surface', kind: 'text', label: '危险动作 / 页面' },
  { id: 'on-action-on-action', fg: 'on-action', bg: 'action', kind: 'text', label: '主按钮文字 / 主按钮底' },
  { id: 'on-action-on-disabled-action', fg: 'on-action', bg: 'disabled-action', kind: 'text', label: '禁用主按钮文字 / 禁用底（豁免）' },
  { id: 'border-field-on-surface', fg: 'border-field', bg: 'surface', kind: 'ui', label: '目录/管理输入边界 / 页面' },
  { id: 'border-field-admin-on-surface', fg: 'border-field-admin', bg: 'surface', kind: 'ui', label: '后台输入边界 / 页面' },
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
  const monoStack = fontStack(flat, 'mono', '"Study Mono", "JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, monospace')
  const zhStack = fontStack(flat, 'zh', '"Study Mono", "Blog WenKai", "LXGW WenKai", "Kaiti SC", KaiTi, "Songti SC", serif')

  return (
    <DocsLayout active="foundations">
      <nav className="docs-crumbs" aria-label="面包屑">
        <a href="/">首页</a> <span aria-hidden="true">/</span> <span aria-current="page">主题基础</span>
      </nav>
      <h1 className="docs-h1">主题基础</h1>
      <div className="docs-body docs-intro">
        <p>
          正文用宽松的行距，列表把时间和状态对齐。你可以从<a href="/tokens.json" download>主题变量</a>中查到每个颜色和字号。
        </p>
      </div>

      <div data-tokens-state={tokensState} data-testid="tokens-state">
        {tokensState === 'loading' ? <p className="docs-meta">正在读取 /tokens.json…</p> : null}
        {tokensState === 'error' ? (
          <p className="docs-note docs-note--warn" role="alert">
            暂时无法加载主题文件，下面显示默认值。
          </p>
        ) : null}
      </div>

      <Section id="palette" title="色板与语义">
        <p>
          变量统一加 <code>--ming-</code> 前缀，只在 <code>[data-ming-ui="light"]</code> 根及后代生效。同色的用途仍分开命名：
          改焦点色不会连带改变正文链接，改危险色也不会影响普通错误文字。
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
          色值来自 tokens.json；<code>backdrop</code> 为半透明遮罩（#0006），只在模态背后使用。每张色卡已标注语义用途，便于在页面上核对。
        </p>
      </Section>

      <Section id="contrast" title="对比度（实测值）">
        <p>
          普通文字目标至少 <strong>4.5:1</strong>，必要的控件边界与焦点目标至少 <strong>3:1</strong>；<code>rule</code>{' '}
          只作装饰分隔，不承担文本或控件边界。数值由 tokens.json 的色值实时计算，随 token 变更自动更新；同一行的 “Aa” 样本使用页面实际的
          <code>--ming-*</code> 变量着色。
        </p>
        <div className="docs-table-wrap" role="region" aria-label="对比度实测表" tabIndex={0}>
          <table className="docs-table" data-testid="contrast-table">
            <caption className="docs-sr-only">色值组合、目标与实际对比度</caption>
            <thead>
              <tr>
                <th scope="col">组合</th>
                <th scope="col">样本</th>
                <th scope="col">目标</th>
                <th scope="col">实测</th>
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
          半透明颜色会先与背景色混合，再计算对比度。
        </p>
      </Section>

      <Section id="typography" title="双语字阶">
        <p>
          英文用等宽字体，中文优先用楷体。屏幕宽度不超过 660px 时，正文字号缩小 1px，标题保持原来的大小。
        </p>
        <div className="docs-type-sample">
          <p className="docs-type-label">英文正文 · 桌面 16 / ≤660px 15 · 行高 1.45 · 字重 300</p>
          <div className="ming-prose" lang="en">
            <p data-type-sample="en-body">
              We left the hut before dawn. The <strong>ridge</strong> appeared through the cloud, and a
              <a className="ming-link" href="/patterns/#scenario-blog"> quiet morning</a> unfolded along the west path.
            </p>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">中文正文 · 桌面 18 / ≤660px 17 · 行高 1.82 · 字重 300</p>
          <div className="ming-prose" lang="zh-CN">
            <p data-type-sample="zh-body">
              走出树林，<strong>山脊</strong>在云后露出来。我们沿着溪水向上走。到达旧木桥时，手表上显示
              <span lang="en"> 06:42 / 3.8 km</span>。
            </p>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">英文标题 H1 / H2 / H3 · 28 / 21 / 17 · 字重 500 · 行高 1.3（≤660px 保持）</p>
          <div className="ming-prose" lang="en">
            <div data-type-sample="en-h1">A quiet morning</div>
            <div data-type-sample="en-h2">The west path</div>
            <div data-type-sample="en-h3">What we packed</div>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">中文标题 H1 / H2 / H3 · 30 / 23 / 19 · 字重 300 · 行高 1.4（≤660px 保持）</p>
          <div className="ming-prose" lang="zh-CN">
            <div data-type-sample="zh-h1">雨后的山脊</div>
            <div data-type-sample="zh-h2">路线与笔记</div>
            <div data-type-sample="zh-h3">清晨出发</div>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">UI 控件 · 桌面 14 / ≤660px 13 · 字重 500</p>
          <button type="button" className="ming-button ming-button--plain" data-type-sample="ui-control">Save draft</button>
        </div>
        <div className="docs-table-wrap" role="region" aria-label="字阶规格表" tabIndex={0}>
          <table className="docs-table docs-table--compact" data-testid="type-table">
            <caption className="docs-sr-only">双语字阶规格</caption>
            <thead>
              <tr><th scope="col">角色</th><th scope="col">桌面</th><th scope="col">≤660px</th><th scope="col">字重</th><th scope="col">行高</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">英文正文、代码</th><td>16px</td><td>15px</td><td>300</td><td>1.45</td></tr>
              <tr><th scope="row">中文正文</th><td>18px</td><td>17px</td><td>300</td><td>1.82</td></tr>
              <tr><th scope="row">英文标题 H1 / H2 / H3</th><td>28 / 21 / 17px</td><td>保持</td><td>500</td><td>1.3</td></tr>
              <tr><th scope="row">中文标题 H1 / H2 / H3</th><td>30 / 23 / 19px</td><td>保持</td><td>300</td><td>1.4</td></tr>
              <tr><th scope="row">工具栏、附注</th><td>14 / 13px</td><td>13 / 12px</td><td>500 / 400</td><td>—</td></tr>
              <tr><th scope="row">文章操作行、时间</th><td>17 / 12px</td><td>状态允许折行</td><td>300 / 400</td><td>—</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="spacing" title="间距与布局">
        <p>
          间距取 4、8、12、16、20、24、32 px。直角、无投影；层级由 1px 细线、2px 页眉与留白表达。下面的刻度直接读取 tokens.json 的
          <code>spacing</code> 值。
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
              <tr><th scope="row">阅读容器</th><td>最大 76ch，宽度扣除 2.8ch；顶部留白 <code>clamp(22px, 6vh, 76px)</code>；只在阅读容器使用，不作用于整页。</td></tr>
              <tr><th scope="row">目录列</th><td>日期列 6ch、间隔 1ch、标题列 <code>minmax(0, 1fr)</code>；不足一行的日期不补齐未知精度。</td></tr>
              <tr><th scope="row">管理工具栏</th><td>上 18px、下 16px，间隔 12px，可换行；吸顶 <code>top: 0</code>，按换行后的实际高度留滚动余量。</td></tr>
              <tr><th scope="row">操作行</th><td>行按钮上下各 18px（标准）；桌面紧凑演示各 7px，并用 <code>min-height: 44px</code> 保留点击面积。</td></tr>
              <tr><th scope="row">桌面三列</th><td>时间 9ch、弹性任务列、状态至少 10ch；窄容器把状态移到标题下一行；长路径可断行，代码与宽表只在自身横滚。</td></tr>
              <tr><th scope="row">模态</th><td>短确认宽 <code>min(420px, 92vw)</code>、内边距 26px；历史宽版 <code>min(730px, 94vw)</code>、最大高度 <code>85dvh</code>，内容区独立滚动。</td></tr>
            </tbody>
          </table>
        </div>
        <p className="docs-meta">在 <a href="/patterns/#scenario-macos">任务列表</a> 里切换 Compact spacing，可直接量到行高变化与 ≥44px 的行按钮点击区。</p>
      </Section>

      <Section id="focus" title="焦点、链接与禁用">
        <p>
          键盘焦点统一为 <strong>2px solid focus</strong>（#075b80）、外移 <strong>3px</strong>，不得被滚动区裁掉。链接默认 1px
          实线下划线，offset .2em；悬停或键盘聚焦时加粗到 2px 并变为 accent。禁用按钮移除悬停响应，也不参与 Tab 顺序。
        </p>
        <div className="docs-focus-demo">
          <a className="ming-link" href="#focus" data-focus-sample="link">Focusable link</a>
          <button type="button" className="ming-button ming-button--primary" data-focus-sample="button">Save draft</button>
          <button type="button" className="ming-button ming-button--plain" data-focus-sample="plain">Preview</button>
          <button type="button" className="ming-button ming-button--primary" disabled data-focus-sample="disabled">Unavailable</button>
          <button type="button" className="ming-filter" aria-pressed="true" data-focus-sample="filter">Posts</button>
        </div>
        <p className="docs-meta">
          用 Tab / Shift+Tab 依次聚焦上面的链接与按钮，观察 2px 外框与 3px 偏移。
        </p>
      </Section>

      <Section id="fonts" title="字体与回退">
        <p>
          浏览器从左到右选择可用字体。如果某个字没有对应的字形，会继续尝试下一种字体。
        </p>
        <div className="docs-type-sample">
          <p className="docs-type-label">mono 栈（英文正文、代码、UI）</p>
          <p className="docs-font-demo" data-font-sample="mono" lang="en" style={{ fontFamily: `var(--ming-font-mono, ${monoStack})` }}>
            Study Mono → JetBrains Mono → ui-monospace → Menlo → monospace. 0123456789 — 10:24 / 3.8 km
          </p>
          <p className="docs-meta"><code>{monoStack}</code></p>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">zh 栈（中文正文与标题）</p>
          <p className="docs-font-demo" data-font-sample="zh" lang="zh-CN" style={{ fontFamily: `var(--ming-font-zh, ${zhStack})` }}>
            雨后的山脊：走出树林，山脊在云后露出来。生僻字与兼容区示例：龘、𠀋、鬱、𪚥；emoji 交给系统回退 🙂。
          </p>
          <p className="docs-meta"><code>{zhStack}</code></p>
        </div>
        <ul>
          <li>样式表不附带字体文件。如果想使用指定字体，请在自己的页面中加载。</li>
          <li>禁用合成粗体与连字；中文强调用点线偏移，英文强调用 500 字重（见 Prose 示例）。</li>
          <li>设备上没有指定字体时，浏览器会使用系统字体。</li>
        </ul>
      </Section>

      <Section id="isolation" title="主题根与隔离">
        <p>
          要让样式只影响文章，在文章容器上加 <code>data-ming-ui="light"</code>。要让它影响整个页面，把这个属性放在 html 元素上。
        </p>
        <p className="docs-meta">
          从 <a href="/components/">组件目录</a> 选一个组件，对照它的实时示例、参数表与反例；下载组件清单请看 <a href="/ai/">AI 指南</a>。
        </p>
      </Section>

      <nav className="docs-pager" aria-label="文档翻页">
        <a href="/start/" rel="prev">快速开始</a>
        <a href="/components/" rel="next">组件目录</a>
      </nav>
    </DocsLayout>
  )
}
