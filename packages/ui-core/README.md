# @alucpro/ming-ui-core 0.2.1

Scoped CSS for articles, tables, forms and lists. No JavaScript or bundled fonts.

[Docs](https://ui.aluc.me/) · [English guide](https://github.com/AlucPro/ming-ui#guide) · [中文指南](https://github.com/AlucPro/ming-ui/blob/main/README.zh-CN.md)

```sh
npm install --save-exact @alucpro/ming-ui-core@0.2.1
```

```js
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import '@alucpro/ming-ui-core/prose.css'
```

```html
<main data-ming-ui="light">
  <article class="ming-prose" lang="en">
    <h1>Field notes</h1>
    <details class="ming-disclosure">
      <summary>Route</summary>
      <p>Follow the creek to the old bridge.</p>
    </details>
  </article>
</main>
```

Use `theme.css` first. Add `controls.css` for interactive elements and `prose.css` for articles, code and tables. For plain HTML, download [ming-ui.css](https://ui.aluc.me/ming-ui.css) and link it from your page instead of using the imports above.

## 主题与变量

把 `data-ming-ui="light"` 放在需要样式的容器上。正文用 `lang` 区分中英文。可在容器内覆盖 `--ming-accent` 等变量，修改后检查文字、按钮和焦点对比度。

从包中读取 `tokens.json` 查看主题变量，读取 `components.json` 查看组件参数、状态和示例路径。[接入指南](https://github.com/AlucPro/ming-ui/blob/main/packages/ui-core/AI.md)介绍视觉与文案规则及交互检查。

## 组件与类名

| 组件 | 类名 | 说明 |
| --- | --- | --- |
| Link | `.ming-link` | 真实 `<a href>`，保留复制地址、新标签打开；外链加 ↗ 与可读说明 |
| Button | `.ming-button` + `--plain` / `--primary` / `--danger` | React 组件；默认 `type=button`；busy 锁定并说明进行中动作 |
| SearchField | `.ming-search`（`--compact` 用于目录筛选） | React 组件 + HTML 契约；`type=search`，必须有可访问名称；清空后焦点留在输入框 |
| Select | `.ming-select` | 原生 `<select>`，由页面定义选项和默认值 |
| FilterGroup | `.ming-filters` / `.ming-filter` | 同组一个 `aria-pressed=true`，选中下划线；不引入 tabpanel |
| Toolbar | `.ming-toolbar`（`--sticky`） | 左筛选/状态、右主操作；小屏换行保持 DOM 顺序 |
| ListRow | `.ming-row` / `.ming-row--action` | 链接行（日期列 6ch + 标题）或整行按钮；两种动作互斥，禁止嵌套按钮 |
| Notice | `.ming-notice` + `--status` / `--error` | `role=status` / `role=alert`；错误保留到解决或明确关闭 |
| EmptyState | `.ming-empty` | `data-reason=empty/filtered`，可放 action 插槽 |
| ModuleSwitcher | `.ming-modules` | React；`aria-expanded` / `aria-controls`、唯一 ID、Esc 回焦、外点不抢焦 |
| Disclosure | `.ming-disclosure` | 原生 `<details>` / `<summary>` |
| Dialog | `.ming-dialog`（`--wide` 为宽版） | 原生 `<dialog>`；焦点入内/循环、Esc、关闭回焦 |
| Prose | `.ming-prose` | 标题、段落、列表、引用、强调、链接、图注、代码、表格 |
| CodeBlock | `.ming-code` + `.ming-code-toolbar` / `.ming-code-copy` | 保留空格与自身横滚；复制逻辑由页面处理 |
| DataTable | `.ming-table` | `caption`、`th scope`、数值列右对齐、自身横滚且键盘可达 |

