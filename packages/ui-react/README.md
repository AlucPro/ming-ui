# @alucpro/ming-ui-react 0.2.0

Ming UI 的 React 交互组件，配合 `@alucpro/ming-ui-core` 的三份样式使用。`react` 为 peer 依赖（^19.3.1），不依赖 `react-dom`、路由或数据层；从包名直接导入组件和类型。

```tsx
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import '@alucpro/ming-ui-core/prose.css'
import { Button, SearchField, FilterGroup, Toolbar, ListRow, Notice, EmptyState, ModuleSwitcher, Dialog } from '@alucpro/ming-ui-react'
```

| 导出 | 行为摘要 |
| --- | --- |
| `Button` | `variant='plain'|'primary'|'danger'`；默认 `type=button`；`busy` 锁定并显示 `busyLabel`；禁用不响应悬停 |
| `SearchField` | 受控 `value` / `onValueChange` / 可选 `onClear`、`onCompositionChange`；`type=search`；`label` 必填作为可访问名；`ref` 透传 input；清空后焦点留在输入框 |
| `FilterGroup` | 受控单选组；同组仅一个 `aria-pressed=true`；每次点击都 `onChange(value)`（含当前项）；键盘 Tab / 空格 / Enter 由原生按钮提供 |
| `Toolbar` | `leading` / `actions` 两组；`display:contents` 保持与扁平行相同的换行与 Tab 顺序；`sticky` 吸顶；小组件不拥有筛选状态 |
| `ListRow` | 返回 `<li>`；`href` 渲染真实链接，`onActivate` 渲染整行按钮，二者互斥；`meta`、`trailing`；操作型支持 `disabled` |
| `Notice` | `kind='status'|'error'` → `role=status|alert`；可选 `action` + `onAction` 成对；错误保留至页面清除 |
| `EmptyState` | `reason='empty'|'filtered'`；`message` + 可选 `action` 插槽 |
| `ModuleSwitcher` | 触发按钮 `aria-expanded`/`aria-controls`/`aria-label`；菜单唯一 ID；当前项 `aria-current=page`；当前项点击只关闭并回焦；Esc 回焦；外点/焦点移出只关闭；`onOpenChange` 每次真实开合回调一次 |
| `Dialog` | 原生 `<dialog>`；`title`、`open`、`onClose`、`initialFocus`、`returnFocus`、`children`、`actions`；打开后焦点入内并 Tab/Shift+Tab 循环；Esc 与关闭只回调一次；关闭回触发点（或 `returnFocus`）；`open=false` 外部关闭回焦但不回调 `onClose` |

## 约定

- 组件不持有业务数据、不发请求、不推断权限或发布状态；页面持有 `value`、`busy`、错误与重试。
- `Dialog` 的 `title` 可为字符串或自定义节点；使用自定义节点（例如返回按钮）时请同时传 `aria-label` 保持稳定可访问名。
- 完整 API、默认值、状态、键盘与反例见文档站 `/components/` 与 `@alucpro/ming-ui-core/components.json`、`AI.md`。
