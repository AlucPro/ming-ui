# Ming UI · 给其他仓库 AI 的接入指南（0.2.1）

本文件与 `components.json`、`tokens.json`、`@alucpro/ming-ui-core` / `@alucpro/ming-ui-react` 0.2.1 同版本。开始任何 UI 工作前先读这里，再按任务查 `components.json` 和 `apps/ui-docs` 的示例。

## 先查什么

1. 锁文件/安装清单里的 UI 版本（当前 `0.2.1`）；版本不一致时按对应版本目录或升级说明处理，不要假设新版 API 存在。
2. `components.json`：15 个组件的 `name`、`batch`、`className`、`requiredProps`、`optionalProps`、`states`、`checks`、`example`、`docsAnchor`、`reactImport`、`exportName`。
3. 本文件的“按页面任务选组件”表和示例文件；示例只用合成数据，不含真实接口或密钥。
4. `tokens.json` 的语义色、字体栈、字号、间距、焦点；不要手写主题色，不要复制旧站 CSS。

## 视觉与文案

先看同类组件。使用 Ming UI 的字体栈、字号、行高、留白和分隔线表达层级。沿用主题的操作色、错误色和焦点外框。状态要能从文字或语义读出，不能只靠颜色。增加边框、图标或强调色前，先确认现有排版无法传达哪一项信息。

- 从读者正在做的事写起。搜索框说明能搜哪些字段，按钮写执行的动作。保留已经清楚的短句，删去重复标题、实现细节和没有依据的评价。
- 报错时说清哪一步没完成、哪些内容仍可用、下一步能做什么。只写已经确认的原因。刷新失败时可写“列表未更新，仍显示 10:24 的记录”，不要让普通用户排查接口。
- 使用说明按实际操作顺序写，引用界面上真实的按钮名。用能复现的例子代替功能罗列。逐一核对数字、单复数、时间、条件和操作结果。不要把手动重试写成自动恢复。

## 交互完整性检查

新增组件或组合页面时，按实际支持的状态走一遍下表。只给适用的行为加测试。页面持有数据和请求状态，组件负责呈现、事件和可访问性。

| 场景 | 验证方法 |
| --- | --- |
| 触发与反馈 | 用键盘和指针分别完成操作，核对可访问名称、焦点可见性和结果。忙碌时重复触发不能重复提交，结束后恢复可用。 |
| 搜索与选择 | 试中文输入、清空、无数据、无匹配。清空能恢复结果时提供入口并把焦点还给输入框。单选提示与可见项一致，跨页多选要说明隐藏的选择。 |
| 请求失败与恢复 | 保留查询、旧结果和上次成功时间。只有明确无法执行时才停用重试。联网后撤销过期的离线警告，数据更新成功后再改时间。不要自动重放结果未知的写入。 |
| 焦点与退出 | 走完取消、关闭和成功路径。操作入口消失时把焦点移到合理的后续控件，用户已移走焦点时不要抢回。弹窗另验 Tab 循环和 Esc。 |
| 内容与窄屏 | 检查语义结构、长标题、长提示和中英文换行。在 320px 下核对可读性与操作可达性，宽表格在容器内滚动。 |

## 导入路径（实际可用导出）

- HTML / Astro / 任意静态页面：`@alucpro/ming-ui-core/theme.css`、`@alucpro/ming-ui-core/controls.css`、`@alucpro/ming-ui-core/prose.css`；`@alucpro/ming-ui-core/tokens.json`、`@alucpro/ming-ui-core/components.json`。
- React：从 `@alucpro/ming-ui-react` 具名导入 9 个组件：`Button`、`SearchField`、`FilterGroup`、`Toolbar`、`ListRow`、`Notice`、`EmptyState`、`ModuleSwitcher`、`Dialog`（另有类型导出）。`react` 是 peer 依赖，应用只保留一份 React；本包不依赖 `react-dom`、路由、数据层或样式包。
- 其余 6 项是 HTML/CSS 契约，不需要 React 运行时：`Link`（`.ming-link`）、`Select`（`.ming-select`）、`Disclosure`（`.ming-disclosure`）、`Prose`（`.ming-prose`）、`CodeBlock`（`.ming-code`）、`DataTable`（`.ming-table`）。

```html
<main data-ming-ui="light">
  <input class="ming-search" type="search" aria-label="Search tasks" />
  <ul class="ming-list">
    <li class="ming-row ming-row--action">
      <button type="button" class="ming-row-button">
        <span class="ming-row-title">Check backup snapshot<small class="ming-row-meta">09:20</small></span>
        <span class="ming-row-trailing">Done</span>
      </button>
    </li>
  </ul>
  <p class="ming-notice ming-notice--error" role="alert">Refresh failed. Showing results from 10:24. <button type="button" class="ming-notice-action">Retry</button></p>
</main>
```

```tsx
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import '@alucpro/ming-ui-core/prose.css'
import { SearchField, Button, ListRow, Notice } from '@alucpro/ming-ui-react'

<SearchField label="Search tasks" value={query} onValueChange={setQuery} />
<Button variant="primary" busy={loading} busyLabel="Refreshing…" onClick={refresh}>Refresh</Button>
```

## 按页面任务选组件

| 任务 | 先看 | 关键约束 |
| --- | --- | --- |
| 按标题搜索列表 | `SearchField` + `ListRow` + `EmptyState` | 清空只发一次 `onValueChange('')`；焦点留在输入框；空态与加载/错误互斥 |
| 管理列表筛选与行操作 | `FilterGroup` + `Toolbar` + `ListRow` + `Button` | 切组/点当前组是否清查询由页面决定；恢复/删除等动作名称写具体动词 |
| 失败恢复、离线旧数据 | `Notice`（`role=alert`）+ `Button` | 保留旧结果与上次成功时间；`Retry` 保留查询；断网时停用写操作；不要自动重放未知结果的写入 |
| 确认/历史/详情弹窗 | `Dialog` | 焦点入内并循环；Esc 与关闭按钮各只回调一次；关闭回触发点（触发行消失传 `returnFocus`）；危险动作默认聚焦取消/关闭 |
| 模块导航 | `ModuleSwitcher` | 闭态保留 `hidden`；当前项点击只关闭并回焦；外点不抢焦；每实例唯一 ID |
| 阅读/预览/历史正文 | `Prose`（+ `CodeBlock` / `DataTable` / `Disclosure`） | 预览与公开页共用 `.ming-prose`；语言放在 `lang` 上；复制成功/拒绝都要可读 |
| 折叠详情/限额/目录 | `Disclosure` | 展开前零请求；加载/缓存/重试由页面负责 |

## 页面负责什么（state、request、业务）

组件只呈现并发出用户意图，不拥有业务状态：

- 页面持有 `value`、`busy`、查询、请求序号、缓存、错误与重试。`SearchField` 受控；IME 组合输入期间可用 `onCompositionChange` 推迟远程查询；页面用请求序号丢弃乱序响应。
- 页面决定清空/切组时是否重置其他条件（`FilterGroup` 每次点击都会 `onChange`，同一项也会通知）。
- `ListRow` 的 `href` 与 `onActivate` 互斥；不要嵌套按钮或链接；删除/恢复后的选中行与是否切组由页面决定。
- 发布、恢复、删除、权限、路由、缓存与确认文案由应用负责；组件不推断发布状态，不拼生产链接，不渲染未经处理的 HTML。
- 主题根用 `[data-ming-ui="light"]`；可覆盖 `--ming-*` 语义变量（如 `--ming-accent`），改后需复验文字/主按钮/焦点对比度；弹层必须挂在主题作用域内或把根放在 `html`/`body` 上。

## 禁止 / 不要

- 不要手写主题色、不要复制旧站整份 CSS（`post.css` / `admin.css` / `listing.css` 等）或把 `body`/`button` 全局规则带进新页面。
- 不要在 `Link` 里放 `button`、在 `Button` 里放 `a`、在 `ListRow` 同时传 `href` 与 `onActivate`。
- 不要把 `placeholder` 当作唯一可访问名称；`SearchField` 必须传 `label`，`Select` 必须有 `label` 或 `aria-label`。
- 不要依赖组件内部 DOM、未导出的 CSS 选择器或私有应用路径；仅使用公开入口与 `components.json` 记录的表面。
- 不要在组件里发请求、轮询、上报遥测、读取登录态；不要用 `busy` 之外的乐观重放。
- 不要发布、部署或改业务 API；本包只做 UI。

## 接入验收

检查键盘、焦点返回、窄屏、空状态和失败重试。记录实际验证过的平台。示例路径相对 Ming UI 源仓库，安装包不包含文档站。

## 清单示例（SearchField）

```json
{
  "name": "SearchField",
  "batch": "A",
  "className": "ming-search",
  "platforms": ["html", "react"],
  "requiredProps": ["label", "value", "onValueChange"],
  "optionalProps": ["onClear", "onCompositionChange", "disabled", "placeholder", "name", "id", "ref"],
  "states": ["empty", "typing", "composing", "filled", "disabled", "hover", "focus-visible"],
  "checks": ["V03", "V04", "V06", "V10", "V11", "V12"],
  "example": "apps/ui-docs/src/examples/SearchFieldExample.tsx",
  "docsAnchor": "/components/#search-field",
  "reactImport": "@alucpro/ming-ui-react",
  "exportName": "SearchField"
}
```
