import { useMemo } from 'react'
import DocsLayout from '../components/DocsLayout'
import Section from '../components/Section'
import { contrastRatio, formatRatio } from '../lib/contrast'
import { useI18n } from '../lib/i18n'
import { FALLBACK_COLORS, findToken, flattenTokens } from '../lib/tokens'
import type { FlatTokens } from '../lib/tokens'
import { useFetchText } from '../lib/useFetchText'

const COLOR_ROLES: Array<{ token: string; role: string; roleEn: string; use: string; useEn: string }> = [
  { token: 'surface', role: '背景', roleEn: 'Background', use: '页面、卡片和弹窗的底色', useEn: 'Pages, cards, and dialogs' },
  { token: 'text', role: '主要文字', roleEn: 'Primary text', use: '正文、标题、正文链接默认色', useEn: 'Body copy, headings, and default links' },
  { token: 'text-muted', role: '次要文字', roleEn: 'Muted text', use: '图片说明、文章署名', useEn: 'Captions and bylines' },
  { token: 'text-meta', role: '附注', roleEn: 'Meta text', use: '表格说明、列表行尾的状态', useEn: 'Table notes and row trailing labels' },
  { token: 'rule-strong', role: '主要分隔线', roleEn: 'Strong rule', use: '页眉和表头的下边线', useEn: 'Header and table-head dividers' },
  { token: 'rule', role: '分隔线', roleEn: 'Rule', use: '用于区分列表行', useEn: 'Row dividers' },
  { token: 'border-field', role: '选择框边框', roleEn: 'Field border', use: '下拉选择框和紧凑搜索框', useEn: 'Selects and compact search fields' },
  { token: 'border-field-admin', role: '搜索框边框', roleEn: 'Search border', use: '常规搜索框', useEn: 'Default search fields' },
  { token: 'action', role: '主操作底色', roleEn: 'Action fill', use: '主要按钮的背景', useEn: 'Primary button background' },
  { token: 'on-action', role: '主操作文字', roleEn: 'On action', use: '主要按钮上的文字', useEn: 'Text inside primary buttons' },
  { token: 'accent', role: '强调色', roleEn: 'Accent', use: '链接和按钮的悬停颜色', useEn: 'Link and button hover color' },
  { token: 'focus', role: '焦点', roleEn: 'Focus', use: '2px 焦点外框', useEn: '2px focus outline' },
  { token: 'surface-code', role: '代码底色', roleEn: 'Code surface', use: '代码块和行内代码', useEn: 'Code blocks and inline code' },
  { token: 'surface-hover', role: '悬停底色', roleEn: 'Hover surface', use: '模块菜单的悬停背景', useEn: 'Hover state in module menus' },
  { token: 'error', role: '错误提示', roleEn: 'Error', use: '操作失败时显示的文字', useEn: 'Failure messages' },
  { token: 'destructive', role: '危险操作', roleEn: 'Destructive', use: '删除等难以撤销的操作', useEn: 'Hard-to-undo actions such as delete' },
  { token: 'disabled-action', role: '禁用主按钮底色', roleEn: 'Disabled action', use: '按钮停用后保留白色文字', useEn: 'Keeps light text legible when disabled' },
  { token: 'backdrop', role: '弹窗遮罩', roleEn: 'Backdrop', use: '弹窗背后的半透明背景', useEn: 'Translucent scrim behind dialogs' },
]

type ContrastKind = 'text' | 'ui' | 'decor'

const CONTRAST_PAIRS: Array<{ id: string; fg: string; bg: string; kind: ContrastKind; label: string; labelEn: string }> = [
  { id: 'text-on-surface', fg: 'text', bg: 'surface', kind: 'text', label: '正文 / 页面', labelEn: 'Text / Surface' },
  { id: 'text-muted-on-surface', fg: 'text-muted', bg: 'surface', kind: 'text', label: '次要文字 / 页面', labelEn: 'Muted / Surface' },
  { id: 'text-meta-on-surface', fg: 'text-meta', bg: 'surface', kind: 'text', label: '附注 / 页面', labelEn: 'Meta / Surface' },
  { id: 'text-on-surface-code', fg: 'text', bg: 'surface-code', kind: 'text', label: '正文 / 代码底', labelEn: 'Text / Code surface' },
  { id: 'text-muted-on-surface-code', fg: 'text-muted', bg: 'surface-code', kind: 'text', label: '次要文字 / 代码底', labelEn: 'Muted / Code surface' },
  { id: 'accent-on-surface', fg: 'accent', bg: 'surface', kind: 'text', label: '链接强调 / 页面', labelEn: 'Accent / Surface' },
  { id: 'accent-on-surface-code', fg: 'accent', bg: 'surface-code', kind: 'text', label: '链接强调 / 代码底', labelEn: 'Accent / Code surface' },
  { id: 'error-on-surface', fg: 'error', bg: 'surface', kind: 'text', label: '错误提示 / 页面', labelEn: 'Error / Surface' },
  { id: 'destructive-on-surface', fg: 'destructive', bg: 'surface', kind: 'text', label: '危险操作 / 页面', labelEn: 'Destructive / Surface' },
  { id: 'on-action-on-action', fg: 'on-action', bg: 'action', kind: 'text', label: '主按钮文字 / 主按钮底', labelEn: 'On action / Action' },
  { id: 'on-action-on-disabled-action', fg: 'on-action', bg: 'disabled-action', kind: 'text', label: '已停用的主按钮文字 / 按钮底色', labelEn: 'On action / Disabled action' },
  { id: 'border-field-on-surface', fg: 'border-field', bg: 'surface', kind: 'ui', label: '选择框边框 / 页面', labelEn: 'Field border / Surface' },
  { id: 'border-field-admin-on-surface', fg: 'border-field-admin', bg: 'surface', kind: 'ui', label: '搜索框边框 / 页面', labelEn: 'Search border / Surface' },
  { id: 'focus-on-surface', fg: 'focus', bg: 'surface', kind: 'ui', label: '焦点外框 / 页面', labelEn: 'Focus / Surface' },
  { id: 'rule-on-surface', fg: 'rule', bg: 'surface', kind: 'decor', label: '细线 / 页面（仅装饰）', labelEn: 'Rule / Surface (decorative)' },
]

const DEFAULT_SPACE = [4, 8, 12, 16, 20, 24, 32]

function fallbackFor(token: string): string {
  return FALLBACK_COLORS[token] ?? '#000'
}

function requirementLabel(kind: ContrastKind, isEn: boolean): string {
  if (kind === 'text') return '≥ 4.5:1'
  if (kind === 'ui') return '≥ 3:1'
  return isEn ? 'Decorative' : '仅装饰'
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
  const { locale, pick } = useI18n()
  const isEn = locale === 'en'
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
      <nav className="docs-crumbs" aria-label={pick('面包屑', 'Breadcrumb')}>
        <a href="/">{pick('首页', 'Home')}</a> <span aria-hidden="true">/</span> <span aria-current="page">{pick('主题基础', 'Foundations')}</span>
      </nav>
      <h1 className="docs-h1">{pick('主题基础', 'Foundations')}</h1>
      <div className="docs-body docs-intro">
        <p>
          {pick(
            <>想改链接颜色，或看看中文正文用了多大的字号？下面列出了浅色主题的默认值，也可以<a href="/tokens.json" download>下载 tokens.json</a>。</>,
            <>Need to tweak a link color or check the type scale? Below are the light-theme defaults. You can also <a href="/tokens.json" download>download tokens.json</a>.</>,
          )}
        </p>
      </div>

      <div data-tokens-state={tokensState} data-testid="tokens-state">
        {tokensState === 'loading' ? <p className="docs-meta">{pick('正在加载主题…', 'Loading tokens…')}</p> : null}
        {tokensState === 'error' ? (
          <p className="docs-note docs-note--warn" role="alert">
            {pick('主题文件没有加载成功。下面显示的是备用值，请刷新页面重试。', 'Could not load tokens.json. Showing fallback values—reload to try again.')}
          </p>
        ) : null}
      </div>

      <Section id="palette" title={pick('颜色与用途', 'Colors')}>
        <p>
          {pick(
            <>在带有 <code>data-ming-ui="light"</code> 的容器内，可以按用途覆盖 <code>--ming-</code> 变量。例如，链接悬停时的文字和焦点框默认用同一种蓝色。只改 <code>--ming-focus</code>，链接颜色不变。</>,
            <>Override <code>--ming-</code> variables inside any <code>data-ming-ui="light"</code> container. Hover links and focus rings share the same blue by default—change <code>--ming-focus</code> alone to leave link colors intact.</>,
          )}
        </p>
        <div className="docs-swatches" data-testid="palette">
          {COLOR_ROLES.map(({ token, role, roleEn, use, useEn }) => (
            <div className="docs-swatch" data-token={token} key={token} title={isEn ? useEn : use}>
              <span
                className="docs-chip"
                data-chip={token}
                aria-hidden="true"
                style={{ background: `var(--ming-${token}, ${fallbackFor(token)})` }}
              />
              <span className="docs-swatch-text">
                <b>--ming-{token}</b>
                <span>{isEn ? roleEn : role} · {valueFor(token)}</span>
              </span>
            </div>
          ))}
        </div>
        <p className="docs-meta">
          {pick(
            <>弹窗背后的半透明遮罩使用 <code>--ming-backdrop</code>。它会透出页面底色。</>,
            <>Dialogs use <code>--ming-backdrop</code> for the translucent scrim behind them.</>,
          )}
        </p>
      </Section>

      <Section id="contrast" title={pick('颜色对比度', 'Contrast')}>
        <p>
          {pick(
            <>普通文字与背景的对比度目标为 <strong>4.5:1</strong> 以上，控件边框和焦点框为 <strong>3:1</strong> 以上。<code>--ming-rule</code> 颜色较浅，适合分隔列表行，不适合画输入框或显示文字。</>,
            <>Body text targets at least <strong>4.5:1</strong> contrast; field borders and focus rings target <strong>3:1</strong>. <code>--ming-rule</code> is meant for row dividers, not inputs or text.</>,
          )}
        </p>
        <div className="docs-table-wrap" role="region" aria-label={pick('颜色对比度表', 'Color contrast table')} tabIndex={0}>
          <table className="docs-table" data-testid="contrast-table">
            <caption className="docs-sr-only">{pick('色值组合、目标与实际对比度', 'Color pairs, targets, and measured contrast')}</caption>
            <thead>
              <tr>
                <th scope="col">{pick('组合', 'Pair')}</th>
                <th scope="col">{pick('样本', 'Sample')}</th>
                <th scope="col">{pick('目标', 'Target')}</th>
                <th scope="col">{pick('计算值', 'Ratio')}</th>
                <th scope="col">{pick('判定', 'Result')}</th>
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
                    <th scope="row">{isEn ? pair.labelEn : pair.label}<br /><code>{pair.fg}</code> / <code>{pair.bg}</code></th>
                    <td>
                      <span
                        className="docs-contrast-sample"
                        data-contrast-sample=""
                        style={{
                          color: `var(--ming-${pair.fg}, ${fallbackFor(pair.fg)})`,
                          background: `var(--ming-${pair.bg}, ${fallbackFor(pair.bg)})`,
                        }}
                      >
                        {pick('Aa 正文', 'Aa Text')}
                      </span>
                    </td>
                    <td>{requirementLabel(pair.kind, isEn)}</td>
                    <td>
                      <span className="docs-contrast-value" data-contrast-value="">
                        {formatRatio(ratio)}
                      </span>
                    </td>
                    <td>
                      <span className={pass ? 'docs-contrast-pass' : 'docs-contrast-fail'} data-contrast-pass={pass ? 'true' : 'false'}>
                        {need === null ? pick('仅装饰', 'Decorative') : pass ? pick('通过', 'Pass') : pick('未通过', 'Fail')}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="docs-note">
          {pick(
            '表格按主题文件里的色值计算对比度，半透明颜色会先与背景混合。改过主题后，请用项目里的实际颜色重新检查。',
            'Ratios are calculated from tokens.json; translucent colors are blended over the background first. Recheck with your real colors after customizing.',
          )}
        </p>
      </Section>

      <Section id="typography" title={pick('中英文字号与行距', 'Typography')}>
        <p>
          {pick(
            <>给 <code>.ming-prose</code> 标明语言。中文用 <code>lang="zh-CN"</code>，行距稍宽，英文用 <code>lang="en"</code>，采用等宽字体。屏幕宽度不超过 660px 时，正文缩小 1px，标题字号不变。</>,
            <>Set <code>lang</code> on <code>.ming-prose</code>. Chinese (<code>zh-CN</code>) gets looser leading; English (<code>en</code>) uses the monospace stack. Below 660px, body text shrinks 1px while headings keep their size.</>,
          )}
        </p>
        <div className="docs-type-sample">
          <p className="docs-type-label">{pick('英文正文 · 行高 1.45', 'English body · line-height 1.45')}</p>
          <div className="ming-prose" lang="en">
            <p data-type-sample="en-body">
              We left the hut before dawn. By the time we reached the <strong>ridge</strong>, the fog had lifted.
              We stopped for breakfast and compared <a className="ming-link" href="/patterns/#scenario-blog">trail notes</a>.
            </p>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">{pick('中文正文 · 行高 1.82', 'Chinese body · line-height 1.82')}</p>
          <div className="ming-prose" lang="zh-CN">
            <p data-type-sample="zh-body">
              天还没亮，我们就出了木屋。爬上<strong>山脊</strong>时，雾已经散了。坐下来吃早饭，我看了一眼手表，屏幕上写着
              <span lang="en"> 06:42 / 3.8 km</span>。
            </p>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">{pick('英文标题 · 28 / 21 / 17px', 'English headings · 28 / 21 / 17px')}</p>
          <div className="ming-prose" lang="en">
            <div data-type-sample="en-h1">A quiet morning</div>
            <div data-type-sample="en-h2">The west path</div>
            <div data-type-sample="en-h3">What we packed</div>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">{pick('中文标题 · 30 / 23 / 19px', 'Chinese headings · 30 / 23 / 19px')}</p>
          <div className="ming-prose" lang="zh-CN">
            <div data-type-sample="zh-h1">雨后的山脊</div>
            <div data-type-sample="zh-h2">路线与笔记</div>
            <div data-type-sample="zh-h3">清晨出发</div>
          </div>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">{pick('普通按钮沿用外层容器的字体和字号', 'Plain buttons inherit the container font and size')}</p>
          <button type="button" className="ming-button ming-button--plain" data-type-sample="ui-control">Save draft</button>
        </div>
        <div className="docs-table-wrap" role="region" aria-label={pick('字号与行高表', 'Type scale table')} tabIndex={0}>
          <table className="docs-table docs-table--compact" data-testid="type-table">
            <caption className="docs-sr-only">{pick('中英文字号与行距规格', 'Chinese and English type scale specs')}</caption>
            <thead>
              <tr><th scope="col">{pick('用途', 'Role')}</th><th scope="col">{pick('大于 660px', '> 660px')}</th><th scope="col">≤660px</th><th scope="col">{pick('字重', 'Weight')}</th><th scope="col">{pick('行高', 'Leading')}</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">{pick('英文正文、行内代码', 'English body & inline code')}</th><td>16px</td><td>15px</td><td>300</td><td>1.45</td></tr>
              <tr><th scope="row">{pick('中文正文', 'Chinese body')}</th><td>18px</td><td>17px</td><td>300</td><td>1.82</td></tr>
              <tr><th scope="row">{pick('英文标题 H1 / H2 / H3', 'English H1 / H2 / H3')}</th><td>28 / 21 / 17px</td><td>{pick('不变', 'Same')}</td><td>500</td><td>1.3</td></tr>
              <tr><th scope="row">{pick('中文标题 H1 / H2 / H3', 'Chinese H1 / H2 / H3')}</th><td>30 / 23 / 19px</td><td>{pick('不变', 'Same')}</td><td>300</td><td>1.4</td></tr>
              <tr><th scope="row">{pick('工具栏、行尾状态', 'Toolbar & trailing status')}</th><td>14 / 13px</td><td>13 / 12px</td><td>500 / 400</td><td>1.45</td></tr>
              <tr><th scope="row">{pick('操作行标题、时间', 'Action row title & timestamp')}</th><td>17 / 12px</td><td>{pick('不变', 'Same')}</td><td>300</td><td>1.45</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section id="spacing" title={pick('间距与布局', 'Spacing & layout')}>
        <p>
          {pick(
            <>列表行之间用 1px 细线隔开。工具栏里的按钮相隔 12px，下面留出 16px。下方的刻度取自 <code>tokens.json</code> 的 <code>spacing</code>。</>,
            <>List rows use 1px dividers. Toolbar items sit 12px apart with 16px below. The scale below comes from <code>spacing</code> in <code>tokens.json</code>.</>,
          )}
        </p>
        <ul className="docs-space-list" aria-label={pick('间距刻度', 'Spacing scale')}>
          {spaceValues.map((value) => (
            <li key={value} data-space={value}>
              <span className="docs-space-label">{value}px</span>
              <span className="docs-space-bar" style={{ width: `${value * 6}px` }} aria-hidden="true" />
              <span>
                {value === 4
                  ? pick('最小刻度', 'Smallest step')
                  : value === 12
                    ? pick('工具栏间隔', 'Toolbar gap')
                    : value === 16
                      ? pick('工具栏下留白', 'Below toolbar')
                      : value === 18
                        ? pick('操作行上下', 'Action row vertical')
                        : value === 32
                          ? pick('区块留白', 'Section gap')
                          : pick('刻度', 'Step')}
              </span>
            </li>
          ))}
        </ul>
        <div className="docs-table-wrap" role="region" aria-label={pick('布局与密度规格表', 'Layout and density table')} tabIndex={0}>
          <table className="docs-table docs-table--compact" data-testid="layout-table">
            <caption className="docs-sr-only">{pick('布局、密度与滚动规格', 'Layout, density, and scrolling specs')}</caption>
            <thead>
              <tr><th scope="col">{pick('区域', 'Area')}</th><th scope="col">{pick('规格', 'Spec')}</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">{pick('阅读容器', 'Reading container')}</th><td>{pick(<>在外层容器上设置 <code>max-width: var(--ming-prose-max)</code>，把行宽限制在 76ch 以内。正文样式本身不限制宽度。</>, <>Set <code>max-width: var(--ming-prose-max)</code> on the wrapper to cap line length at 76ch. Prose itself stays full-width.</>)}</td></tr>
              <tr><th scope="row">{pick('目录列', 'Archive column')}</th><td>{pick('日期占 6ch，右侧留 1ch，标题占余下的宽度。省略日期时，标题独占一行。', 'Dates take 6ch plus a 1ch gap; titles fill the rest. Without a date, titles take the full row.')}</td></tr>
              <tr><th scope="row">{pick('管理工具栏', 'Admin toolbar')}</th><td>{pick('上方留 18px，下方留 16px。工具栏固定在顶部时，按换行后的高度预留空间，避免挡住内容。', '18px above, 16px below. When sticky, reserve space for its wrapped height so content is not obscured.')}</td></tr>
              <tr><th scope="row">{pick('操作行', 'Action rows')}</th><td>{pick('行按钮上下各留 18px。桌面任务示例的紧凑模式改为各 7px，按钮高度至少 44px。', '18px vertical padding by default; 7px in compact desktop mode, keeping at least a 44px tap target.')}</td></tr>
              <tr><th scope="row">{pick('任务列表', 'Task list')}</th><td>{pick('时间放在任务名下方，状态靠右。窄屏下空间不足时，状态可以换到下一行。', 'Timestamps sit beneath the title and status aligns right, wrapping cleanly on narrow screens.')}</td></tr>
              <tr><th scope="row">{pick('弹窗', 'Dialogs')}</th><td>{pick(<>默认宽度为 <code>min(420px, 92vw)</code>，宽版为 <code>min(730px, 94vw)</code>。两者最高都是 <code>85dvh</code>，内容过长时在弹窗内滚动。</>, <>Default width <code>min(420px, 92vw)</code>, wide <code>min(730px, 94vw)</code>. Both cap height at <code>85dvh</code> and scroll internally.</>)}</td></tr>
            </tbody>
          </table>
        </div>
        <p className="docs-meta">{pick(<>打开<a href="/patterns/#scenario-macos">桌面任务</a>，勾选 Compact spacing，比较同一屏能显示多少条任务。</>, <>Open <a href="/patterns/#scenario-macos">Desktop tasks</a> and toggle Compact spacing to compare density.</>)}</p>
      </Section>

      <Section id="focus" title={pick('焦点、链接与禁用', 'Focus, links & disabled')}>
        <p>
          {pick(
            <>焦点框宽 <strong>2px</strong>，与控件相隔 <strong>3px</strong>。如果控件在滚动区边缘，请留出足够的空间，让整个外框都能看见。链接的下划线默认宽 1px。鼠标悬停或键盘聚焦时，链接变成强调色，下划线加粗到 2px。</>,
            <>Focus outlines are <strong>2px</strong> wide with a <strong>3px</strong> offset—leave enough padding near scroll edges so the ring stays visible. Links default to a 1px underline and thicken to 2px in the accent color on hover or focus.</>,
          )}
        </p>
        <div className="docs-focus-demo">
          <a className="ming-link" href="#focus" data-focus-sample="link">Focusable link</a>
          <button type="button" className="ming-button ming-button--primary" data-focus-sample="button">Save draft</button>
          <button type="button" className="ming-button ming-button--plain" data-focus-sample="plain">Preview</button>
          <button type="button" className="ming-button ming-button--primary" disabled data-focus-sample="disabled">Unavailable</button>
          <button type="button" className="ming-filter" aria-pressed="true" data-focus-sample="filter">Posts</button>
        </div>
        <p className="docs-meta">
          {pick('按 Tab 向后移动，按 Shift+Tab 返回。焦点会跳过已停用的 Unavailable 按钮。', 'Press Tab and Shift+Tab to step through—focus skips the disabled Unavailable button.')}
        </p>
      </Section>

      <Section id="fonts" title={pick('字体与回退', 'Fonts & fallbacks')}>
        <p>
          {pick('浏览器从左到右选择可用字体。如果某个字没有对应的字形，会继续尝试下一种字体。', 'Browsers pick the first available font left to right and fall back per glyph when a character is missing.')}
        </p>
        <div className="docs-type-sample">
          <p className="docs-type-label">{pick('英文正文的候选字体', 'English font stack')}</p>
          <p className="docs-font-demo" data-font-sample="mono" lang="en" style={{ fontFamily: `var(--ming-font-mono, ${monoStack})` }}>
            Trail log 0123456789 — 10:24 / 3.8 km
          </p>
          <p className="docs-meta"><code>{monoStack}</code></p>
        </div>
        <div className="docs-type-sample">
          <p className="docs-type-label">{pick('中文正文与标题的候选字体', 'Chinese font stack')}</p>
          <p className="docs-font-demo" data-font-sample="zh" lang="zh-CN" style={{ fontFamily: `var(--ming-font-zh, ${zhStack})` }}>
            雨后的山脊。试试看，你的设备能显示龘、𠀋、鬱、𪚥和 🙂 吗？
          </p>
          <p className="docs-meta"><code>{zhStack}</code></p>
        </div>
        <ul>
          <li>{pick('样式表不附带字体文件。如果想使用指定字体，请在自己的页面中加载。', 'No fonts are bundled. Load your own font files if you want a specific typeface.')}</li>
          <li>{pick(<>主题关闭了合成粗体和连字。<a href="/components/prose/">正文示例</a>里，中文用点状下划线表示强调，英文则把字重调到 500。</>, <>Synthetic bold and ligatures are off. In <a href="/components/prose/">Prose</a>, Chinese uses dotted underlines for emphasis while English uses weight 500.</>)}</li>
        </ul>
      </Section>

      <Section id="isolation" title={pick('限定样式范围', 'Scoping')}>
        <p>
          {pick(
            <>只给文章套用主题时，在文章的外层容器上加 <code>data-ming-ui="light"</code>。整页使用时，把属性放在 <code>html</code> 上。弹窗也要放在主题范围内。</>,
            <>Put <code>data-ming-ui="light"</code> on a wrapper to theme one section, or on <code>html</code> for the whole page. Keep dialogs inside that scope.</>,
          )}
        </p>
        <p className="docs-meta">
          <a href="/components/">{pick('查看组件示例', 'Browse components')}</a> · <a href="/components.json" download>{pick('下载组件清单', 'Download manifest')}</a>
        </p>
      </Section>

      <nav className="docs-pager" aria-label={pick('文档翻页', 'Pagination')}>
        <a href="/start/" rel="prev">{pick('快速开始', 'Quick start')}</a>
        <a href="/components/" rel="next">{pick('组件目录', 'Components')}</a>
      </nav>
    </DocsLayout>
  )
}
