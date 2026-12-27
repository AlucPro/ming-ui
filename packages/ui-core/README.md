# @alucpro/ming-ui-core 0.2.0

Ming UI 的浅色主题、控件样式与正文排版。可在静态 HTML、Astro 或 React 项目中按需引入。

[接入指南](./AI.md)包含视觉与文案规则、组件选择和交互完整性检查。

## 入口

| 入口 | 用途 |
| --- | --- |
| `@alucpro/ming-ui-core/theme.css` | `[data-ming-ui="light"]` 主题根：颜色、字体栈、字号、行高、间距、焦点外框、根级基础规则 |
| `@alucpro/ming-ui-core/controls.css` | A/B 批交互组件：Link、Button、SearchField、Select、FilterGroup、Toolbar、ListRow、Notice、EmptyState、ModuleSwitcher、Disclosure、Dialog |
| `@alucpro/ming-ui-core/prose.css` | `.ming-prose` 阅读排版、`.ming-code` / `.ming-code-toolbar`、`.ming-table`、`.ming-byline`、`.ming-contents` |
| `@alucpro/ming-ui-core/tokens.json` | 语义令牌（唯一来源；`pnpm ui:check` 校验 theme.css 与之一致） |
| `@alucpro/ming-ui-core/components.json` | 15 项组件机器清单（供其他仓库的 AI 和工具读取） |

## 快速开始（HTML / Astro）

```html
<link rel="stylesheet" href=".../theme.css" />
<link rel="stylesheet" href=".../controls.css" />
<link rel="stylesheet" href=".../prose.css" />
<main data-ming-ui="light">
  <input class="ming-search ming-search--compact" type="search" name="q" aria-label="Search post titles" />
  <ul class="ming-list">
    <li class="ming-row"><time class="ming-row-meta" datetime="2024-11-08">11-08</time>
      <a class="ming-link ming-row-title" href="/post/">Title</a></li>
  </ul>
  <article class="ming-prose" lang="zh-CN">…</article>
</main>
```

React 项目从 `@alucpro/ming-ui-react` 导入交互组件，并在应用入口引入同样三份 CSS；主题根放在根元素或局部容器上。

## 主题与变量

- 所有规则都限定在 `[data-ming-ui="light"]` 内；根外元素的计算样式不变。根内可覆盖任意 `--ming-*` 语义变量（例如 `--ming-accent`），同页多个主题根互不影响。
- 颜色令牌见 `src/tokens.json`：`surface/text`、`textMuted/textMeta`、`ruleStrong/rule`、`borderField/borderFieldAdmin`、`action/onAction`、`accent/focus`、`surfaceCode/surfaceHover`、`error/destructive`、`disabledAction/backdrop` 等。普通文字对比度 ≥ 4.5:1，控件边界与焦点 ≥ 3:1（`pnpm ui:test` 输出实测值）。
- 字体只提供栈，不打包字体文件、不使用 `@font-face`：中文 `Study Mono → Blog WenKai → Kaiti SC / KaiTi → serif`；无字体时回退系统字体仍可读。Blog 继续按内容加载子集，Admin 使用生成的后台分片；文档站首版不加载任何字体文件，直接依赖系统等宽/中文回退（也可在接入时加载本地子集）。缺字交给系统回退。
- 焦点外框 `2px solid var(--ming-focus)`，`outline-offset: 3px`，不裁剪；链接下划线 1px / `.2em`，悬停或键盘聚焦加到 2px 并变强调色。

## 组件与类名

| 组件 | 类名 | 说明 |
| --- | --- | --- |
| Link | `.ming-link` | 真实 `<a href>`，保留复制地址、新标签打开；外链加 ↗ 与可读说明 |
| Button | `.ming-button` + `--plain` / `--primary` / `--danger` | React 组件；默认 `type=button`；busy 锁定并说明进行中动作 |
| SearchField | `.ming-search`（`--compact` 用于目录筛选） | React 组件 + HTML 契约；`type=search`，必须有可访问名称；清空后焦点留在输入框 |
| Select | `.ming-select` | 原生 `<select>`，空值代表全部，Undated 是独立值 |
| FilterGroup | `.ming-filters` / `.ming-filter` | 同组一个 `aria-pressed=true`，选中下划线；不引入 tabpanel |
| Toolbar | `.ming-toolbar`（`--sticky`） | 左筛选/状态、右主操作；小屏换行保持 DOM 顺序 |
| ListRow | `.ming-row` / `.ming-row--action` | 链接行（日期列 6ch + 标题）或整行按钮；两种动作互斥，禁止嵌套按钮 |
| Notice | `.ming-notice` + `--status` / `--error` | `role=status` / `role=alert`；错误保留到解决或明确关闭 |
| EmptyState | `.ming-empty` | `data-reason=empty/filtered`，可放 action 插槽 |
| ModuleSwitcher | `.ming-modules` | React；`aria-expanded` / `aria-controls`、唯一 ID、Esc 回焦、外点不抢焦 |
| Disclosure | `.ming-disclosure` | 原生 `<details>` / `<summary>` |
| Dialog | `.ming-dialog`（`--wide` 为历史宽版） | 原生 `<dialog>`；焦点入内/循环、Esc、关闭回焦 |
| Prose | `.ming-prose` | 标题、段落、列表、引用、强调、链接、图注、代码、表格 |
| CodeBlock | `.ming-code` + `.ming-code-toolbar` / `.ming-code-copy` | 保留空格与自身横滚；复制失败选中原文 |
| DataTable | `.ming-table` | `caption`、`th scope`、数值列右对齐、自身横滚且键盘可达 |

