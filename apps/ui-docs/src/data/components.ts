// Source of truth for the 15 component documentation pages. Each entry spells
// out purpose, API/structure, defaults, states, keyboard semantics, a
// counterexample with a corrected version and a copyable usage snippet.
// Props reflect the v0.2.0 contract in .local/ui-v1/contract.md.

export interface PropRow {
  name: string
  type: string
  defaultValue: string
  description: string
  required?: boolean
}

export interface StructureRow {
  element: string
  attrs: string
  description: string
}

export interface StateRow {
  name: string
  description: string
}

export interface Counterexample {
  title: string
  wrong: string
  why: string
  right: string
  note: string
}

export interface ComponentDoc {
  slug: string
  name: string
  batch: 'A' | 'B'
  kind: 'react' | 'html'
  className: string
  exampleKey: string
  exampleFile: string
  purpose: string
  intro: string
  props?: PropRow[]
  structure?: StructureRow[]
  defaults: string[]
  states: StateRow[]
  keyboard: string[]
  a11y: string[]
  counterexample: Counterexample
  usage: string
  related: string[]
}

export const COMPONENT_DOCS: ComponentDoc[] = [
  // ───────────────────────────────── A batch ─────────────────────────────────
  {
    slug: 'link',
    name: 'Link',
    batch: 'A',
    kind: 'html',
    className: 'ming-link',
    exampleKey: 'LinkExample',
    exampleFile: 'LinkExample.html',
    purpose: '给文章标题或一段文字加上链接，读者可以复制地址或在新标签页打开。',
    intro: '按 Enter 打开链接。需要另开窗口时，提前告诉读者。',
    structure: [
      {
        element: '<a>',
        attrs: 'class="ming-link" href="…"',
        description: '必填。真实 URL 或同页锚点；没有 href 的占位不是链接。点击后由浏览器导航。',
      },
      {
        element: '链接文本',
        attrs: '描述目标的文字',
        description: '链接名要能脱离上下文说明去向，例如 “Read the component catalogue”，不要写 “click here”。',
      },
      {
        element: '外链提示',
        attrs: 'target="_blank" rel="noopener noreferrer" + 可读说明',
        description: '新标签打开时给出视觉箭头 ↗ 和可访问说明（aria-label 或视觉隐藏文本），不要只靠箭头。',
      },
    ],
    defaults: [
      '原生 `<a>` 行为：Enter 激活，Tab 到达，可复制地址，可新标签打开。',
      '主题不改变 href、target、rel 或下载属性，也不添加点击脚本。',
      '仅站外链接使用 `target="_blank"`，并同时带 `rel="noopener noreferrer"` 与可读提示。',
    ],
    states: [
      { name: 'default', description: '正文色文字，1px 实线下划线，offset .2em；不依赖颜色单独表达可点击。' },
      { name: 'hover / focus-visible', description: '下划线加粗到 2px，颜色变为 accent（#075b80），键盘焦点还有 2px 外框、外移 3px。' },
      { name: 'focus（键盘）', description: '2px solid focus 外框，offset 3px，不被滚动容器裁掉。' },
      { name: 'visited', description: '不单独设计已访问颜色；目录和正文依赖清晰的链接名，而不是历史色。' },
      { name: '不可用', description: '链接没有 disabled 状态；不可用的目标不渲染 href，或直接不渲染该项。' },
    ],
    keyboard: [
      'Tab / Shift+Tab 在链接之间按 DOM 顺序移动。',
      'Enter 激活链接；新标签链接的打开方式遵循浏览器与用户设置。',
      '链接不响应空格键，也不使用 role="button" 伪装成按钮。',
    ],
    a11y: [
      '可访问名来自链接文本；图标或箭头必须 aria-hidden 或写进说明。',
      '新标签/外链在名称里写明 “(opens in a new tab)” 或等价说明。',
      '整行可点的列表行使用 ListRow 生成锚点，不要在链接里再嵌套按钮或链接。',
    ],
    counterexample: {
      title: '用 span + onclick 假装链接',
      wrong: `<span class="ming-link" onclick="location.href='/blog/'">Read the blog</span>`,
      why: 'span 不在 Tab 顺序里、不响应 Enter，也不能复制地址或在新标签打开；读屏不会把它当作链接。',
      right: `<a class="ming-link" href="/blog/">Read the blog</a>`,
      note: '导航和跳转写进 href；需要行为增强时在真实锚点上叠加 JS，不要替换原生语义。',
    },
    usage: `<a class="ming-link" href="/blog/">Read the blog</a>

<a
  class="ming-link"
  href="https://example.com/"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="Release notes (opens in a new tab)"
>release notes ↗</a>`,
    related: ['list-row', 'button', 'prose'],
  },
  {
    slug: 'button',
    name: 'Button',
    batch: 'A',
    kind: 'react',
    className: 'ming-button',
    exampleKey: 'ButtonExample',
    exampleFile: 'ButtonExample.tsx',
    purpose: '用按钮保存、预览或提交表单。若操作只是跳转到另一个网址，请用 Link。',
    intro: '默认类型是 `button`。要提交表单，请显式设置 `type="submit"`。',
    props: [
      { name: 'children', type: 'ReactNode', defaultValue: '—', required: true, description: '按钮文字，使用动词说明动作，例如 “Save draft”。' },
      { name: 'variant', type: "'plain' | 'primary' | 'danger'", defaultValue: "'plain'", description: '视觉层级：plain 次要操作，primary 一组里只突出一个，danger 用于破坏性动作。' },
      { name: 'busy', type: 'boolean', defaultValue: 'false', description: '进行中：设置 disabled 与 aria-busy，并阻止重复触发；显示 busyLabel。' },
      { name: 'busyLabel', type: 'ReactNode', defaultValue: '未传时保留 children', description: '忙碌时显示的文字，说明正在发生什么，例如 “Publishing…”；未传时保持原 children。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '不可用：原生 disabled，移除悬停响应，不触发 onClick。' },
      { name: 'type', type: "'button' | 'submit' | 'reset'", defaultValue: "'button'", description: '原生按钮类型。提交表单必须显式写 type="submit"。' },
      { name: 'onClick', type: '(event: MouseEvent<HTMLButtonElement>) => void', defaultValue: '—', description: '点击处理函数；busy 或 disabled 时不触发。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '可选的附加类名；不得借此移除焦点样式。' },
      { name: 'ref', type: 'Ref<HTMLButtonElement>', defaultValue: '—', description: '透传到原生 button；可用于 Dialog 的 initialFocus / returnFocus。' },
    ],
    defaults: [
      'variant 默认 `plain`；一组操作里只给最重要的一项 `primary`。',
      'type 默认 `button`；只有明确提交表单时才传 `submit`。',
      'busy 默认 false；busy=true 时按钮 disabled 且 aria-busy=true，文案显示 busyLabel ?? children，回调被阻止。',
      'disabled 默认 false；禁用时原生按钮不响应点击与键盘，悬停样式移除。',
    ],
    states: [
      { name: 'default / hover', description: 'plain 细边线，primary 深色实底白字，danger 使用破坏性颜色；悬停换边线/强调色。' },
      { name: 'focus-visible', description: '2px solid focus 外框、offset 3px，深色按钮在白底和浅底上都可见。' },
      { name: 'busy', description: 'disabled + aria-busy="true"，文案切到 busyLabel；再次点击/回车/空格不触发，直到调用端把 busy 置回 false。' },
      { name: 'disabled', description: '原生 disabled，Tab 跳过，鼠标与键盘都不触发，悬停样式被移除。' },
      { name: 'danger', description: '破坏性动作用 danger；确认弹窗里默认聚焦取消，不默认聚焦危险按钮。' },
    ],
    keyboard: [
      'Tab / Shift+Tab 到达与离开；Enter 或 Space 激活当前按钮一次。',
      'busy 或 disabled 时不在 Tab 顺序中（disabled 原生行为），程序化 click 也不会调用 onClick。',
      '按钮内的文字即名称；没有文字的图标按钮必须提供 aria-label。',
    ],
    a11y: [
      '使用原生 button 语义；不要把 div/span 改成按钮，也不要用 role="button" 重建键盘处理。',
      'busy 状态同时给出 aria-busy 与可读的 busyLabel；进行中的结果另行用 Notice/status 说明。',
      '破坏性动作的文案写清对象，例如 “Delete draft”，不要只写 “OK”。',
    ],
    counterexample: {
      title: '用可点击的 div 承担保存',
      wrong: `<div class="ming-button ming-button--primary" onclick="save()">Save draft</div>`,
      why: 'div 不可聚焦、不响应 Enter/Space、没有 disabled/aria-busy，表单里也不会提交；读屏不把它当按钮。',
      right: `<Button variant="primary" busy={saving} busyLabel="Saving…" onClick={save}>
  Save draft
</Button>`,
      note: '放进 <form> 时要提交请显式写 type="submit"；默认 type="button" 正是为了避免误提交。',
    },
    usage: `import { Button } from '@alucpro/ming-ui-react'

export function SaveAction({ saving, save }: { saving: boolean; save: () => void }) {
  return (
    <Button variant="primary" busy={saving} busyLabel="Saving…" onClick={save}>
      Save draft
    </Button>
  )
}`,
    related: ['toolbar', 'notice', 'dialog'],
  },
  {
    slug: 'search-field',
    name: 'SearchField',
    batch: 'A',
    kind: 'react',
    className: 'ming-search',
    exampleKey: 'SearchFieldExample',
    exampleFile: 'SearchFieldExample.tsx',
    purpose: '输入关键词筛选列表。清空搜索后，可以留在原处继续输入。',
    intro: '用 `value` 保存输入。中文输入法选词时，可以等 `onCompositionChange(false)` 再查询。',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: '输入框的可访问名，作为 input 的 aria-label；组件不渲染单独的 label 元素，禁止只用 placeholder。' },
      { name: 'value', type: 'string', defaultValue: '—', required: true, description: '受控值，由页面持有；外部更新会反映到 input。' },
      { name: 'onValueChange', type: '(value: string) => void', defaultValue: '—', required: true, description: '每次文本变化回调；用户清空时恰好一次 onValueChange("")。' },
      { name: 'onClear', type: '() => void', defaultValue: '—', description: '清空动作的额外通知；用户把值从非空清空时与 onValueChange("") 成对，一次清空只调用一次；外部置空不触发。' },
      { name: 'onCompositionChange', type: '(composing: boolean) => void', defaultValue: '—', description: 'IME 组合开始/结束回调；组合期间页面应暂停远端请求。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '不可用：原生 disabled，退出 Tab 顺序并移除悬停响应。' },
      { name: 'placeholder', type: 'string', defaultValue: '—', description: '输入提示，仅作示例；不承担标签职责。' },
      { name: 'name', type: 'string', defaultValue: '—', description: '原生 name 属性，供表单使用。' },
      { name: 'id', type: 'string', defaultValue: '—', description: 'input 的 id（可选，默认不生成）；label 通过 aria-label 关联。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到原生 input.ming-search。' },
      { name: 'ref', type: 'Ref<HTMLInputElement>', defaultValue: '—', description: '透传到原生 input，用于清空后把焦点还给输入框或外部聚焦。' },
    ],
    defaults: [
      '受控输入：value 由调用端提供，组件不保存第二份文本。',
      '组件只渲染 `<input class="ming-search" type="search">`；不渲染自定义清空按钮，也不增加 Tab 停靠点。',
      '清空：用户操作使值从非空变为空（含原生 type=search 的 cancel）且不在 IME 组合期间时，onValueChange("") 一次，随后 onClear() 一次；外部把 value 置空不触发 onClear。',
      '组合输入：开始后 onCompositionChange(true)，组合期间不触发清空；结束回调 false。',
      'label 必填并作为 aria-label；input 类型为 search；disabled 时原生禁用；ref 透传。',
    ],
    states: [
      { name: 'empty', description: '显示 placeholder（如有）与可访问名称；值为空。' },
      { name: 'typing', description: '每次输入更新受控 value 并触发 onValueChange；页面按需过滤/请求。' },
      { name: 'composing（IME）', description: '中文/日文等组合输入期间 onCompositionChange(true)，页面暂停远端查询；不把中间态当作清空。' },
      { name: 'cleared by user', description: '用户清空（原生 cancel、全选删除或逐字删空）：值变为 ""，onValueChange("") 与 onClear() 各一次；焦点仍在 input 上。' },
      { name: 'disabled', description: '原生 disabled；值仍可见，Tab 跳过，不触发任何回调。' },
      { name: 'controlled update', description: '外部把 value 改成新值（如示例按钮 Set “quiet reading”）或置空时 input 同步更新；外部置空不触发 onClear。' },
    ],
    keyboard: [
      'Tab 到达输入框，直接键入；组件内没有额外清空按钮，Tab 离开直接到下一个控件（任务列表中即结果列表）。',
      'Backspace / Delete 或浏览器对 type=search 的原生 Esc/cancel 清空文本；清空后焦点保留在输入框，可直接继续输入。',
      'IME 组合中 Space/Enter 用于选词，不提交搜索，也不触发 onClear。',
      '不监听全局快捷键；Esc 仅遵循浏览器/平台对 type=search 的原生行为。',
    ],
    a11y: [
      'label 作为 aria-label 提供可访问名；input 保持原生搜索框语义。',
      '没有额外的清空按钮需要命名；清除动作由用户对输入框的原生操作完成，不会把焦点移到别处。',
      '组合状态不打断输入；结果数量变化由页面的 output/status 播报，而不是重复播报整个列表。',
    ],
    counterexample: {
      title: '只有 placeholder 的搜索框',
      wrong: `<input type="search" placeholder="Search posts" />`,
      why: 'placeholder 不是可访问名，输入后消失，读屏与语音控制无法定位；也没有受控值、清空次数或 IME 约定。',
      right: `<SearchField
  label="Search posts"
  value={query}
  placeholder="Title or keyword"
  onValueChange={setQuery}
  onClear={() => setQuery('')}
  onCompositionChange={setComposing}
/>`,
      note: '页面在组合输入期间不要发远端请求；清空是用户对输入框的操作，外部把 value 置空不会调用 onClear；需要回焦时通过 ref 聚焦。',
    },
    usage: `import { useRef, useState } from 'react'
import { SearchField } from '@alucpro/ming-ui-react'

export function PostSearch() {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <SearchField
      ref={inputRef}
      label="Search posts"
      value={query}
      placeholder="Title or keyword"
      onValueChange={setQuery}
      onClear={() => setQuery('')}
    />
  )
}`,
    related: ['filter-group', 'select', 'empty-state', 'list-row'],
  },
  {
    slug: 'select',
    name: 'Select',
    batch: 'A',
    kind: 'html',
    className: 'ming-select',
    exampleKey: 'SelectExample',
    exampleFile: 'SelectExample.html',
    purpose: '从一组固定选项中挑一个，例如年份或主题。',
    intro: '示例里空值表示全部，Undated 只匹配没有日期的文章。',
    structure: [
      {
        element: '<select>',
        attrs: 'class="ming-select" aria-label="Topic" name="topic"',
        description: '原生单值选择框；组件库不渲染外围 label 包裹，名称用 aria-label 或外部 <label for> 提供。',
      },
      {
        element: '<label for="…"> + <select id="…">',
        attrs: '外部标签 + for/id 关联',
        description: '有可见标签时推荐：label 的 for 指向 select 的 id；两种命名方式二选一，不要都缺。',
      },
      {
        element: '<option value="">',
        attrs: 'All topics / All years',
        description: '空值代表“全部”，由页面解释为不限制；不要把 Undated 折进空值。',
      },
      {
        element: '<option value="undated">',
        attrs: 'Undated',
        description: 'Undated 是独立值，与 All years 区分，组合筛选时按真实值求交集。',
      },
      {
        element: 'name / disabled',
        attrs: '原生属性',
        description: 'name 供表单读取；disabled 时退出 Tab 顺序且不可更改。',
      },
    ],
    defaults: [
      '原生 select 行为：移动端使用系统选择器，桌面保留平台键盘惯例。',
      '空字符串 value 代表“全部”；默认选中第一项，由页面设置默认筛选。',
      '选项变化由页面 onChange 重算；组件不记住历史值，也不主动清除其他条件。',
      '没有“搜索”或自定义弹层；需要自定义选项呈现时重新评估，不在此组件上演进。',
    ],
    states: [
      { name: 'default', description: '1px 实线边界与页面底色，当前选项可见。' },
      { name: 'focus-visible', description: '2px solid focus 外框、offset 3px，由主题统一。' },
      { name: 'hover', description: '悬停强调边界；不改变选项含义。' },
      { name: 'disabled', description: '原生 disabled，退出 Tab 顺序、不可打开。' },
      { name: 'changed', description: 'onChange 交给页面重算；可能得到空结果，由 EmptyState 说明。' },
    ],
    keyboard: [
      'Tab / Shift+Tab 到达与离开。',
      '按平台惯例：Space 或 Alt+ArrowDown 打开列表，方向键移动，Enter 确认，Esc 取消。',
      '输入首字母可跳到匹配选项（浏览器原生行为）。',
    ],
    a11y: [
      '始终提供 label 或 aria-label；不要依赖第一项 “All …” 充当名称。',
      '每个 option 的文本能说明含义（2026、Undated），不要只写 “1/2”。',
      '保持原生 select；不要用 div + role=listbox 重建，除非确有需求并完整实现键盘。',
    ],
    counterexample: {
      title: '没有标签，并把 Undated 当作空值',
      wrong: `<select class="ming-select">
  <option value="">All topics</option>
  <option value="">Undated</option>
</select>`,
      why: '没有可访问名；Undated 与“全部”共用空值，页面无法区分，组合筛选会把“不限年份”和“无日期”混为一谈。',
      right: `<label for="post-year">Year</label>
<select id="post-year" name="year" class="ming-select">
  <option value="">All years</option>
  <option value="2026">2026</option>
  <option value="undated">Undated</option>
</select>`,
      note: '页面按 value 求交集：空值跳过该条件，undated 只保留无日期文章；选项变化后由页面重算并处理空态。',
    },
    usage: `<span class="docs-field">
  <label for="post-topic">Topic</label>
  <select id="post-topic" name="topic" class="ming-select">
    <option value="">All topics</option>
    <option value="code">Code</option>
    <option value="life">Life</option>
  </select>
</span>`,
    related: ['search-field', 'filter-group', 'empty-state'],
  },
  {
    slug: 'filter-group',
    name: 'FilterGroup',
    batch: 'A',
    kind: 'react',
    className: 'ming-filters + ming-filter',
    exampleKey: 'FilterGroupExample',
    exampleFile: 'FilterGroupExample.tsx',
    purpose: '在几个互斥的筛选条件之间切换。当前选项始终可见。',
    intro: '选项很少、希望用户一眼看清有哪些选择时用它。选项较多时可以改用 Select。',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: '组的可访问名，渲染为 role="group" 的 aria-label，例如 “Post groups”。' },
      { name: 'items', type: '{ value: string; label?: ReactNode; disabled?: boolean }[]', defaultValue: '—', required: true, description: '选项列表；value 必须唯一，label 省略时显示 value；可单独禁用某一项。' },
      { name: 'value', type: 'string', defaultValue: '—', required: true, description: '当前选中的 value；受控，由页面持有。' },
      { name: 'onChange', type: '(value: string) => void', defaultValue: '—', required: true, description: '每次点击都回调，包括点击当前项；组件不重置查询。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '整组按钮原生禁用，退出 Tab 顺序。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到组容器。' },
      { name: 'id', type: 'string', defaultValue: '—', description: '可选，透传到 role="group" 的容器。' },
    ],
    defaults: [
      '同组正好一个 `aria-pressed="true"`（与受控 value 对应）；取消选中不是本组的状态。',
      '按钮为 `type="button"`；点击当前项仍触发 onChange(value)。',
      '组件不知道查询、年份或路由；换组是否清空查询由页面决定。',
      '不使用方向键 roving tabindex：Tab 在按钮间逐个移动，Space/Enter 触发。',
    ],
    states: [
      { name: 'selected', description: 'aria-pressed="true"，下划线/强调色 + 可读状态，不只依赖颜色。' },
      { name: 'unselected', description: 'aria-pressed="false"，次要文字色。' },
      { name: 'hover', description: '强调色文字/下划线；不改变按下状态。' },
      { name: 'focus-visible', description: '2px solid focus 外框、offset 3px；不裁切于横向滚动容器。' },
      { name: 'disabled', description: '所有按钮原生 disabled，不可点击、Tab 跳过。' },
      { name: 'same-item click', description: '仍调用 onChange(当前 value) 一次；由页面决定保留当前视图，不重复加载时也安全。' },
    ],
    keyboard: [
      'Tab / Shift+Tab 按 DOM 顺序逐个经过组内按钮。',
      'Space 或 Enter 触发当前按钮；选中别的项后焦点留在被点按钮上。',
      '方向键仍可用于滚动页面。',
    ],
    a11y: [
      'role="group" + aria-label 给出组名；每个按钮的 aria-pressed 表示当前状态。',
      '按钮文案保持英文原词（Posts / Private / Trash），与产品界面一致。',
      '同页多组（例如列表分组与空态切换）各自使用不同的 label。',
    ],
    counterexample: {
      title: '用 tablist 假装筛选按钮，并偷偷清空查询',
      wrong: `<div role="tablist" aria-label="Post groups">
  <button role="tab" aria-selected="true">Posts</button>
  <button role="tab" aria-selected="false">Private</button>
</div>`,
      why: '筛选按钮不切换 tabpanel；role=tab 会让读屏期待方向键与受控面板，而组件又没有提供。若点击时在组件内部清空查询，页面状态会与输入框不同步。',
      right: `<FilterGroup
  label="Post groups"
  items={groups}
  value={group}
  onChange={(next) => {
    if (next !== group) setQuery('')
    setGroup(next)
  }}
/>`,
      note: '换组清空查询是页面策略；点击当前组不要清空，避免误触丢失输入。组件只报告点击。',
    },
    usage: `import { useState } from 'react'
import { FilterGroup } from '@alucpro/ming-ui-react'

const groups = [
  { value: 'posts', label: 'Posts' },
  { value: 'private', label: 'Private' },
  { value: 'trash', label: 'Trash' },
]

export function GroupFilter() {
  const [group, setGroup] = useState('posts')
  return <FilterGroup label="Post groups" items={groups} value={group} onChange={setGroup} />
}`,
    related: ['toolbar', 'search-field', 'empty-state'],
  },
  {
    slug: 'toolbar',
    name: 'Toolbar',
    batch: 'A',
    kind: 'react',
    className: 'ming-toolbar',
    exampleKey: 'ToolbarExample',
    exampleFile: 'ToolbarExample.tsx',
    purpose: '把筛选条件和常用操作放在一起。空间不够时，按钮会按原来的顺序换行。',
    intro: '把常用筛选放进 `leading`，新建、导出等按钮放进 `actions`。',
    props: [
      { name: 'leading', type: 'ReactNode', defaultValue: '—', description: '左侧引导区，通常是 FilterGroup 或搜索；在 DOM 中先于 actions。' },
      { name: 'actions', type: 'ReactNode', defaultValue: '—', description: '右侧操作区，例如 Preview 与 + New post；通常放一个 primary。' },
      { name: 'sticky', type: 'boolean', defaultValue: 'false', description: '吸顶；根类加 ming-toolbar--sticky。页面需为换行后的实际高度预留滚动余量。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到根容器。' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '可选，渲染在 leading 与 actions 之后的附加内容。' },
    ],
    defaults: [
      'DOM 顺序始终 leading → actions → children；CSS 只负责对齐与换行，不改变阅读和 Tab 顺序。',
      'sticky 默认 false；开启时类名为 `ming-toolbar ming-toolbar--sticky`，顶部偏移为 0，层级为 10。',
      '组件不声明 role="toolbar"，不截获方向键；内部控件保留各自语义。',
    ],
    states: [
      { name: 'default', description: '单行：leading 左对齐，actions 右对齐，间隔 12px。' },
      { name: 'wrapped', description: '窄屏按可用宽度换行；actions 仍在 leading 之后，不反转、不重叠。' },
      { name: 'sticky', description: '滚动时吸顶；换行后高度变化需要页面留出滚动余量，避免遮住焦点。' },
      { name: 'disabled / busy', description: '由内部 Button / SearchField 等自身状态表达；Toolbar 不统一禁用。' },
    ],
    keyboard: [
      '不新增焦点；Tab 依次经过 leading 内控件，再到 actions 内控件，与视觉顺序一致。',
      '不消费方向键，不设置 roving tabindex。',
      '换行后 Tab 顺序保持不变；sticky 时聚焦元素仍要能滚动到可见位置。',
    ],
    a11y: [
      '普通容器即可；不要为了“工具栏”语义加上会改变键盘模型的 role。',
      'leading 与 actions 里的控件各自提供可访问名（FilterGroup label、Button 文案）。',
    ],
    counterexample: {
      title: '用 CSS order / row-reverse 把主操作挪到前面',
      wrong: `<div class="ming-toolbar" style="display:flex; flex-direction:row-reverse">
  <button class="ming-button ming-button--primary">+ New post</button>
  <div role="group" aria-label="Post groups">…</div>
</div>`,
      why: '视觉上按钮在左，但 DOM 与 Tab 仍从筛选开始；读屏、键盘与指针用户的顺序不一致，窄屏换行时更容易错位。',
      right: `<Toolbar
  leading={<FilterGroup label="Post groups" items={groups} value={group} onChange={setGroup} />}
  actions={<Button variant="primary" onClick={createPost}>+ New post</Button>}
/>`,
      note: '需要视觉上把操作放右边，用布局对齐（justify-content）而不是改变 DOM 顺序或使用 order。',
    },
    usage: `import { Button, FilterGroup, Toolbar } from '@alucpro/ming-ui-react'

<Toolbar
  leading={<FilterGroup label="Post groups" items={groups} value={group} onChange={setGroup} />}
  actions={<Button variant="primary" onClick={createPost}>+ New post</Button>}
/>`,
    related: ['filter-group', 'button', 'list-row'],
  },
  {
    slug: 'list-row',
    name: 'ListRow',
    batch: 'A',
    kind: 'react',
    className: 'ming-row',
    exampleKey: 'ListRowExample',
    exampleFile: 'ListRowExample.tsx',
    purpose: '点击一行可以打开链接，也可以执行操作。每行只选一种行为。',
    intro: '用 `href` 打开新页面，或用 `onActivate` 查看当前行的详情。',
    props: [
      { name: 'title', type: 'ReactNode', defaultValue: '—', required: true, description: '行主文本，也是链接/按钮名称的主体。' },
      { name: 'meta', type: 'ReactNode', defaultValue: '—', description: '时间、日期等附注，例如 2026-11-02 或 10:24。' },
      { name: 'trailing', type: 'ReactNode', defaultValue: '—', description: '右侧状态文字（Published、Failed、Queued）。不要放可交互控件。' },
      { name: 'href', type: 'string', defaultValue: '—', description: '链接行：标题渲染为 <a class="ming-link ming-row-title" href>。与 onActivate 互斥。' },
      { name: 'onActivate', type: '() => void', defaultValue: '—', description: '操作行：li 加 ming-row--action，整行渲染为 <button type="button" class="ming-row-button">。与 href 互斥。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '仅操作行：原生 disabled，退出 Tab 顺序。链接行没有 disabled。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到 li；用于选中高亮等展示状态，不改变动作语义。' },
      { name: 'lang', type: 'string', defaultValue: '—', description: '标题语言（如 zh-CN / en），帮助字体与读屏选择正确语言。' },
      { name: 'target', type: 'string', defaultValue: '—', description: '链接行透传；新标签时同时提供 rel="noopener noreferrer"。' },
      { name: 'rel', type: 'string', defaultValue: '—', description: '链接行透传；外链/新标签时使用 noopener noreferrer。' },
    ],
    defaults: [
      '`href` 与 `onActivate` 二选一；都不传时只渲染静态行内容，不产生整行动作。',
      '链接行：整行可点语义来自标题锚点，`.ming-link ming-row-title`；焦点在链接上。',
      '操作行：整行是单一 `<button type="button">`；disabled 默认为 false。',
      '行内不再嵌套按钮/链接；trailing 只放文字或非交互标签。',
    ],
    states: [
      { name: 'link row', description: '标题为锚点；悬停/焦点时标题出现下划线加粗与强调色；可复制地址。' },
      { name: 'action row', description: 'li 加 ming-row--action，整行是一个按钮；悬停有 surface-hover 背景；Enter/Space 激活一次；行按钮上下 padding 18px（文档侧紧凑演示改为 7px 并保持 ≥44px）。' },
      { name: 'selected', description: '调用端通过 className 标记选中（如背景 + 左侧强调线），同时用页面文字说明选择结果。' },
      { name: 'disabled', description: '仅操作行：原生 disabled，无悬停，Tab 跳过。' },
      { name: 'long title', description: '标题自然换行；日期/状态列保持可见，窄容器下状态可折到标题下一行，不产生页面横向溢出。' },
    ],
    keyboard: [
      '链接行：Tab 到标题锚点，Enter 导航。',
      '操作行：Tab 到整行按钮，Enter 或 Space 激活一次；disabled 跳过。',
      '没有嵌套交互：一次 Tab 停在行级动作上，次级操作放在行外或相邻控件。',
    ],
    a11y: [
      '链接与按钮语义严格区分：导航用 href，页面内动作/选择用 onActivate。',
      '整行按钮的可访问名由 title、meta、trailing 共同构成，文字要能说明行内容。',
      '不要给 li 加 onClick/role=button；键盘与读屏由锚点或按钮原生提供。',
    ],
    counterexample: {
      title: '链接里再套一个按钮，或用可点击 div 包整行',
      wrong: `<div onClick={openPost}>
  <a href="/blog/quiet-reading-list">Designing a quiet reading list</a>
  <button onClick={remove}>Delete</button>
</div>`,
      why: '交互元素嵌套在可点击容器里，指针和读屏难以判断点的是标题、按钮还是整行；Tab 顺序与行为不一致。',
      right: `<ListRow
  title="Designing a quiet reading list"
  meta="2026-11-02"
  href="/blog/quiet-reading-list"
/>

<ListRow
  title="Check backup integrity"
  meta="10:24"
  trailing="Failed"
  onActivate={() => selectTask(task.id)}
/>`,
      note: '一行只承担一个动作。删除、恢复等次级动作放在行外的独立控件，或使用并列按钮布局；不要让 trailing 里出现按钮。',
    },
    usage: `import { ListRow } from '@alucpro/ming-ui-react'

<ul className="ming-rows">
  <ListRow title="Designing a quiet reading list" meta="2026-11-02" href="/blog/quiet-reading-list" />
  <ListRow
    title="Check backup integrity"
    meta="10:24"
    trailing="Failed"
    onActivate={() => selectTask(task.id)}
  />
</ul>`,
    related: ['link', 'toolbar', 'empty-state', 'dialog'],
  },
  {
    slug: 'notice',
    name: 'Notice',
    batch: 'A',
    kind: 'react',
    className: 'ming-notice',
    exampleKey: 'NoticeExample',
    exampleFile: 'NoticeExample.tsx',
    purpose: '告诉用户操作进展。发生错误时，可以在提示旁放一个重试按钮。',
    intro: '普通进度用 `status`。只有需要立即处理的问题才用 `error`。',
    props: [
      { name: 'kind', type: "'status' | 'error'", defaultValue: "'status'", description: 'status 用于进度/普通提示（role=status）；error 用于阻塞失败（role=alert），文案说明对象和下一步。' },
      { name: 'message', type: 'ReactNode', defaultValue: '—', required: true, description: '可读消息；错误要说明失败对象与当前保留状态，例如 “Refresh failed. Showing results from 10:24.”' },
      { name: 'action', type: 'string', defaultValue: '—', description: '动作按钮文字，例如 Retry、View log；只有与 onAction 成对提供时才渲染 .ming-notice-action。' },
      { name: 'onAction', type: '() => void', defaultValue: '—', description: '动作处理函数；与 action 成对提供才渲染按钮；请求进行中可用 disabled 防止重复。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用动作按钮（请求进行中或锁定），原生 disabled。' },
      { name: 'id', type: 'string', defaultValue: '—', description: '可选 id，便于 aria-describedby 关联到输入或列表。' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '附加内容（例如上次检查时间、说明链接）；不要用它替代 message。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到根元素。' },
    ],
    defaults: [
      'kind 默认 `status`，渲染 role="status"；`error` 渲染 role="alert"。',
      '`action` 与 `onAction` 必须成对；只给 `action` 时不渲染按钮（不会出现无响应的 Retry）；disabled=true 时按钮原生禁用。',
      'disabled 默认 false；禁用时动作按钮退出 Tab 顺序并移除悬停响应。',
      'Notice 不管理重试次数或请求状态；页面决定何时显示、隐藏与更新 message。',
    ],
    states: [
      { name: 'status', description: '普通进度使用 status，不打断读屏；可带一个次要动作（如 View log）。' },
      { name: 'error', description: '阻塞失败使用 error/alert；说明失败对象、旧数据/保留状态及下一步，不自动重试。' },
      { name: 'with action', description: 'action 与 onAction 成对时出现 `.ming-notice-action` 按钮，可键盘操作。' },
      { name: 'unpaired action', description: '只传 action 不传 onAction：不渲染按钮（反例见下）；disabled=true 时按钮存在但不可点击。' },
      { name: 'disabled', description: '正在请求或已确定无法重试时停用按钮，消息仍可读。联网后恢复按钮，用 status 提醒用户列表尚未更新。' },
      { name: 'long message', description: '长消息自然换行，动作按钮不被挤出或遮住。' },
    ],
    keyboard: [
      'Notice 本身不可聚焦；动作按钮是一个 Tab 停靠点，Enter/Space 触发。',
      '停用的动作按钮退出 Tab 顺序。重试成功后若按钮消失，页面应让焦点回到刷新入口，除非用户已移到其他控件。',
      '错误显示时由 role=alert 播报；后续更新是否再次播报由页面控制，避免每次刷新都重复打断。',
    ],
    a11y: [
      '错误使用 role="alert"，普通进程使用 role="status"；不要用标题/颜色单独表达失败。',
      '动作文案写清行为（“Retry”“View log”），按钮名称就是可见文字。',
      '消息文本要说明失败对象与保留状态；不要只说 “Error”。',
    ],
    counterexample: {
      title: '错误用 status 播报，Retry 没有处理函数',
      wrong: `<Notice kind="status" message="Offline. Your changes are not saved." action="Retry" />`,
      why: '阻塞错误不会以 alert 播报；Retry 缺少 onAction，按约定不会渲染按钮，用户看见了错误却无路可走。',
      right: `<Notice
  kind="error"
  message="Refresh failed. Showing results from 10:24."
  action="Retry"
  onAction={retry}
/>`,
      note: '错误期间保留旧结果与输入；Retry 交给页面重新检查连接。不要连续刷新时重复播报同一条 alert。',
    },
    usage: `import { Notice } from '@alucpro/ming-ui-react'

<Notice
  kind="error"
  message="Refresh failed. Showing results from 10:24."
  action="Retry"
  onAction={retry}
/>`,
    related: ['button', 'empty-state', 'toolbar'],
  },
  {
    slug: 'empty-state',
    name: 'EmptyState',
    batch: 'A',
    kind: 'react',
    className: 'ming-empty',
    exampleKey: 'EmptyStateExample',
    exampleFile: 'EmptyStateExample.tsx',
    purpose: '列表为空时，说明是还没有内容，还是搜索条件太窄。',
    intro: '新列表可以提供新建入口。没有搜索结果时，让用户一键清除条件。',
    props: [
      { name: 'reason', type: "'empty' | 'filtered'", defaultValue: "'empty'", description: '空库或筛选无匹配；写入 data-reason，文案与动作不同。' },
      { name: 'message', type: 'ReactNode', defaultValue: '—', required: true, description: '说明为什么没有内容；例如 “No posts match these filters.”' },
      { name: 'action', type: 'ReactNode', defaultValue: '—', description: '动作插槽，通常放一个 Button 或 Link；渲染在 .ming-empty-action 内；没有合适下一步时可省略。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到根元素。' },
      { name: 'id', type: 'string', defaultValue: '—', description: '可选 id。' },
      { name: 'hidden', type: 'boolean', defaultValue: 'false', description: '可选隐藏（如保留在 DOM 中由样式/状态切换时）。' },
    ],
    defaults: [
      'reason 默认 `empty`；渲染为 `<p class="ming-empty" data-reason="…">`。',
      '没有 action 时只显示说明文字，不自动生成按钮。',
      '加载中、失败与空结果分别渲染：加载/失败由页面状态或 Notice 表达。',
    ],
    states: [
      { name: 'empty library', description: 'reason="empty"：如 “No posts yet.”，动作可以是 “+ New post”。' },
      { name: 'filtered', description: 'reason="filtered"：如 “No posts match these filters.”，动作是 “Clear search”，由页面清除查询并回焦。' },
      { name: 'no action', description: '只说明情况、不引导动作；不硬塞按钮。' },
      { name: 'loading / error', description: '不属于 EmptyState：加载保持骨架/状态文案，错误用 Notice(error)，避免闪现“暂无内容”。' },
    ],
    keyboard: [
      '容器不参与 Tab；动作插槽里的 Button/Link 保留原生键盘行为。',
      '筛选空态清除查询后，焦点由页面还给搜索框（示例与 Blog 场景均如此）。',
    ],
    a11y: [
      'message 要说明原因；data-reason 便于样式与测试区分两种空态。',
      '不使用 role="alert"：空结果不是错误，也不应打断读屏。',
      '动作名称具体，如 “Clear search”“+ New post”，不要写 “Click here”。',
    ],
    counterexample: {
      title: '加载中先闪一下空态',
      wrong: `{loading ? (
  <EmptyState reason="empty" message="No posts yet." action={<Button>+ New post</Button>} />
) : (
  rows.map((row) => <ListRow key={row.id} {...row} />)
)}`,
      why: '首次加载被误报成“没有文章”，用户可能点新建；加载、错误与空结果应该是三个互斥分支。',
      right: `{status === 'loading' ? (
  <Notice kind="status" message="Loading posts…" />
) : status === 'error' ? (
  <Notice kind="error" message="Couldn't load posts." action="Retry" onAction={load} />
) : rows.length === 0 ? (
  <EmptyState
    reason="filtered"
    message="No posts match these filters."
    action={<Button onClick={clearAndFocus}>Clear search</Button>}
  />
) : (
  rows.map((row) => <ListRow key={row.id} {...row} />)
)}`,
      note: '空库和筛选空态用不同的 reason 与动作；清除条件后把焦点送回输入框，不要留在已消失的按钮上。',
    },
    usage: `import { Button, EmptyState } from '@alucpro/ming-ui-react'

<EmptyState
  reason="filtered"
  message="No posts match these filters."
  action={<Button variant="plain" onClick={clearAndFocus}>Clear search</Button>}
/>`,
    related: ['notice', 'button', 'search-field', 'list-row'],
  },

  // ───────────────────────────────── B batch ─────────────────────────────────
  {
    slug: 'module-switcher',
    name: 'ModuleSwitcher',
    batch: 'B',
    kind: 'react',
    className: 'ming-modules',
    exampleKey: 'ModuleSwitcherExample',
    exampleFile: 'ModuleSwitcherExample.tsx',
    purpose: '在页面顶部切换工作区。展开菜单就能看到当前位置。',
    intro: '按 Esc 收起菜单，或按 Tab 继续浏览链接。',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: '触发按钮的可访问名（aria-label），例如 “Writing, switch module”；按钮可见文字是 current 对应项的 label + 箭头。' },
      { name: 'current', type: 'string', defaultValue: '—', required: true, description: '当前模块 id（links 里的 id）；对应链接标记 aria-current="page"（每个实例唯一）。' },
      { name: 'links', type: '{ id: string; label: ReactNode; href: string }[]', defaultValue: '—', required: true, description: '模块列表；href 是真实地址，顺序即显示顺序；label 是链接文字。' },
      { name: 'onOpenChange', type: '(open: boolean) => void', defaultValue: '—', description: '开合状态通知；仅用于同步页面展示，不用于路由。' },
      { name: 'menuLabel', type: 'string', defaultValue: "'Modules'", description: '导航菜单的 aria-label；同页多实例时使用不同名称以便区分。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到根容器。' },
    ],
    defaults: [
      '初始收起；触发按钮 aria-expanded 与 aria-controls 指向本实例的 nav id（useId 生成唯一值），menuLabel 默认 “Modules”。',
      '当前项链接 aria-current="page"；箭头装饰 aria-hidden。',
      'Esc 关闭并把焦点还给触发按钮；点击当前项 preventDefault、关闭并回焦。',
      '外部点击或焦点移出只关闭，不把焦点抢回触发按钮；卸载时移除监听。',
    ],
    states: [
      { name: 'closed', description: '只渲染触发按钮；菜单链接不在 Tab 顺序中。' },
      { name: 'open', description: 'aria-expanded="true"；菜单浮在触发按钮下方；Tab 进入链接。' },
      { name: 'current item click', description: '当前项点击 preventDefault，菜单关闭，焦点回到触发按钮；页面状态保留。' },
      { name: 'Esc', description: '关闭并回焦到触发按钮。' },
      { name: 'outside click / focus out', description: '关闭菜单但不抢焦点，新焦点留在用户去的地方。' },
      { name: 'two instances', description: '同页两个切换器各自独立开合、独立 id；菜单名称不同。' },
    ],
    keyboard: [
      'Enter 或 Space 在触发按钮上展开/收起。',
      '展开后 Tab 进入链接；Enter 激活链接（当前项只关闭菜单）。',
      'Esc 关闭并把焦点还给触发按钮。',
      'Tab 移出菜单时自动关闭，不拦截用户的前进方向。',
    ],
    a11y: [
      '触发按钮有可访问名（label）、aria-expanded、aria-controls；nav 有 aria-label（menuLabel）。',
      '当前模块用 aria-current="page"，不要只靠勾号或颜色。',
      '不要给链接加 role="menuitem"；这是普通导航。',
    ],
    counterexample: {
      title: '不可键盘展开的假下拉，且没有焦点归还',
      wrong: `<div class="ming-modules" onClick={() => setOpen(!open)}>
  <span role="button" tabIndex={0}>Writing ▾</span>
  {open && (
    <div>
      <a href="/blog">Writing</a>
      <a href="/tasks">Tasks</a>
    </div>
  )}
</div>`,
      why: '没有 aria-expanded/aria-controls；Esc 不能关闭，关闭后焦点不知道回哪里；点击菜单外会误触父容器；没有当前项标记。',
      right: `<ModuleSwitcher
  label="Writing"
  current={current}
  links={links}
  onOpenChange={setOpen}
/>`,
      note: 'current 由实际路由决定，链接使用真实 href；同页两个实例分别传不同的 label 与 menuLabel。',
    },
    usage: `import { useState } from 'react'
import { ModuleSwitcher } from '@alucpro/ming-ui-react'

const links = [
  { id: 'writing', label: 'Writing', href: '/blog' },
  { id: 'tasks', label: 'Tasks', href: '/tasks' },
]

export function HeaderModules() {
  const [open, setOpen] = useState(false)
  return (
    <ModuleSwitcher
      label="Writing"
      current="writing"
      links={links}
      onOpenChange={setOpen}
    />
  )
}`,
    related: ['link', 'dialog', 'patterns'],
  },
  {
    slug: 'disclosure',
    name: 'Disclosure',
    batch: 'B',
    kind: 'html',
    className: 'ming-disclosure',
    exampleKey: 'DisclosureExample',
    exampleFile: 'DisclosureExample.html',
    purpose: '用折叠面板收起目录、补充说明或详细记录。',
    intro: '使用原生 `details` 和 `summary`，无需额外脚本。',
    structure: [
      {
        element: '<details>',
        attrs: 'class="ming-disclosure" open?',
        description: '容器；默认收起，应用需要初始展开时加 open。',
      },
      {
        element: '<summary>',
        attrs: '说明区域的文字',
        description: '原生触发；Tab 到达，Enter/Space 切换。不要把链接或按钮嵌进 summary。',
      },
      {
        element: '内容',
        attrs: 'p / ol / 链接 / 工具条',
        description: '展开后才可见且进入 Tab 顺序；加载、缓存、重试与忙碌状态由页面实现。',
      },
    ],
    defaults: [
      '默认收起（没有 open 属性）；示例第一项显式 open 以展示内容。',
      '原生 toggle 行为；不使用 div + onclick 或 aria-expanded 模拟。',
      '折叠状态不触发任何请求；展开只是显示已渲染内容或通知页面按需加载。',
    ],
    states: [
      { name: 'collapsed', description: '只显示 summary；内容不可见、不可聚焦；不发请求。' },
      { name: 'expanded', description: '显示内容并让其进入 Tab 顺序；open 属性为 true。' },
      { name: 'focus-visible', description: 'summary 获得主题的 2px focus 外框、offset 3px。' },
      { name: 'loading / error（应用层）', description: '在内容区内用 Notice/status 显示加载与失败；不要在 Disclosure 内自动重试。' },
    ],
    keyboard: [
      'Tab / Shift+Tab 到达与离开 summary。',
      'Enter 或 Space 切换展开/收起；焦点留在 summary 上。',
      '展开后的链接、按钮按 DOM 顺序进入 Tab；收起后立即离开顺序。',
    ],
    a11y: [
      '使用原生 details/summary，浏览器自动暴露展开状态；不要手写 aria-expanded。',
      'summary 文本说明将展开的内容，例如 “Reading notes”。',
      '加载失败要说明对象并用可读文字，不只靠图标或颜色。',
    ],
    counterexample: {
      title: '用 div + onclick 模拟折叠，且首次渲染就请求数据',
      wrong: `<div class="ming-disclosure" onclick="this.classList.toggle('open')">
  <div class="summary">Reading notes</div>
  <div class="body">…</div>
</div>`,
      why: 'div 不可聚焦、没有展开状态语义，键盘用户无法打开；折叠内容仍在 Tab 顺序里（只是视觉隐藏）。',
      right: `<details class="ming-disclosure">
  <summary>Reading notes</summary>
  <p>Loading starts when the application expands this section.</p>
</details>`,
      note: '收起时不要请求数据；展开后再由应用触发加载，并在内容区内呈现 loading / error / retry。',
    },
    usage: `<details class="ming-disclosure">
  <summary>Reading notes</summary>
  <p>第一章讨论了如何给长文章安排小标题。</p>
</details>`,
    related: ['prose', 'notice', 'dialog'],
  },
  {
    slug: 'dialog',
    name: 'Dialog',
    batch: 'B',
    kind: 'react',
    className: 'ming-dialog',
    exampleKey: 'DialogExample',
    exampleFile: 'DialogExample.tsx',
    purpose: '在弹窗中查看详情或确认操作。关闭后，焦点会回到打开它的控件。',
    intro: '遇到无法撤销的操作，建议用 `initialFocus` 先选中取消按钮。',
    props: [
      { name: 'title', type: 'ReactNode', defaultValue: '—', required: true, description: '对话框标题；字符串时同时作为 aria-label，否则由标题节点 aria-labelledby 关联。自定义节点时请另传 aria-label。' },
      { name: 'open', type: 'boolean', defaultValue: '—', required: true, description: '受控开合；true 调 showModal，false 关闭并回焦触发元素。' },
      { name: 'onClose', type: '() => void', defaultValue: '—', required: true, description: '按 Esc、点击 Close 或通过原生表单关闭时触发一次。在回调中把 open 设为 false。' },
      { name: 'actions', type: 'ReactNode', defaultValue: '—', description: '底部操作区，渲染在 children 之后；DOM 顺序即 Tab 顺序。取消/次要动作在前，主操作或危险动作在后。' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '对话框正文；可包含表单、标题与说明。' },
      { name: 'initialFocus', type: 'RefObject<HTMLElement | null>', defaultValue: '—', description: '打开时的首选焦点（危险确认指向取消按钮）；缺省按 [autofocus] → 首个可聚焦元素（通常是头部 Close）→ dialog 的顺序。' },
      { name: 'returnFocus', type: 'RefObject<HTMLElement | null>', defaultValue: '—', description: '回焦兜底：触发元素已不在 DOM 时使用；调用端在触发点消失时可指向列表标题。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到原生 dialog 元素；历史详情等宽版可传 ming-dialog--wide（基准宽 min(730px, 94vw)）。' },
    ],
    defaults: [
      '原生 `<dialog>` + `showModal()`：进入 top layer，背景 inert，Esc 触发原生 cancel；短确认宽 min(420px, 92vw)、内边距 26px。',
      'DOM 顺序：头部（标题 + `.ming-dialog-close` Close 按钮，aria-label="Close"）→ 正文 children → actions。默认首个可聚焦元素是头部的 Close。',
      '打开焦点：`initialFocus` → `[autofocus]` → 首个可聚焦元素 → dialog 自身；Tab / Shift+Tab 在内部循环（末尾回到头部 Close）。',
      'Esc / cancel / Close 按钮只触发一次 onClose；外部把 open 置 false 也会回焦，但不再调用 onClose。',
      '关闭回焦：优先触发元素（打开时的 activeElement），不存在时用 returnFocus，再退回无。',
      '危险确认不默认聚焦危险按钮：传 initialFocus 指向取消按钮，并让取消排在 actions 第一位。',
    ],
    states: [
      { name: 'closed', description: '不渲染可见对话框；触发按钮保留原位。' },
      { name: 'open（detail / confirm）', description: 'showModal 后焦点进入；背景不可交互；Tab 在 Close → 正文可聚焦项 → actions → Close 之间循环。' },
      { name: 'danger confirmation', description: '默认焦点在取消按钮（initialFocus）；危险按钮需要显式移动焦点并激活，Enter 不会误触。没有 initialFocus 时默认焦点落在头部 Close（安全关闭）。' },
      { name: 'busy action', description: '保存/删除进行中由调用端禁用按钮（Button busy 或 disabled），防止重复提交。' },
      { name: 'closing via Esc / close button', description: 'onClose 一次；回焦到触发元素。' },
      { name: 'trigger removed', description: '触发点已消失时使用 returnFocus，仍不可用则安全退回，不抛错。' },
    ],
    keyboard: [
      '打开后 Tab / Shift+Tab 只在对话框内循环：头部 Close → 正文中的可聚焦项 → actions → 回到 Close；Esc 关闭并回焦触发元素。',
      'Enter / Space 激活当前按钮；危险动作必须显式聚焦并激活，不使用 Esc 等同确认。',
      '头部 Close、操作按钮都在循环内；关闭后焦点回到打开它的控件。',
    ],
    a11y: [
      '原生 dialog 语义 + 标题关联；`title` 要说明意图（“Discard draft?”），不要只写 “Confirm”；头部关闭按钮有可读名称 Close。',
      '取消按钮放在危险按钮之前，并用 initialFocus 让打开时的初始焦点落在取消；危险动作写清对象与后果。',
      '焦点陷阱与回焦是组件责任；页面负责在关闭后更新状态与读屏播报（如 “Draft discarded”）。',
    ],
    counterexample: {
      title: '缺少 onClose 与取消动作的受控弹窗',
      wrong: `<Dialog open={open} title="Discard draft?" actions={
  <Button variant="danger">Discard draft</Button>
} />`,
      why: '没有 onClose：按 Esc 或点头部 Close 无法把 open 置回 false，对话框关不掉；actions 里只有危险按钮，没有取消的出口，误操作无可挽回。',
      right: `<Dialog
  open={open}
  title="Discard draft?"
  onClose={() => setOpen(false)}
  initialFocus={cancelRef}
  actions={
    <>
      <Button ref={cancelRef} variant="plain" onClick={cancel}>Keep editing</Button>
      <Button variant="danger" onClick={discard}>Discard draft</Button>
    </>
  }
>
  <p>Your unsaved edits will be removed.</p>
</Dialog>`,
      note: '默认首个可聚焦是头部 Close；危险确认仍用 initialFocus 把焦点放到取消按钮（取消排在危险动作之前）。弹层放在主题根内，不需要 portal。',
    },
    usage: `import { useRef, useState } from 'react'
import { Button, Dialog } from '@alucpro/ming-ui-react'

export function DiscardDraft() {
  const [open, setOpen] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>Discard draft…</Button>
      <Dialog
        open={open}
        title="Discard draft?"
        onClose={() => setOpen(false)}
        initialFocus={cancelRef}
        actions={
          <>
            <Button ref={cancelRef} variant="plain" onClick={() => setOpen(false)}>Keep editing</Button>
            <Button variant="danger" onClick={() => setOpen(false)}>Discard draft</Button>
          </>
        }
      >
        <p>Your unsaved edits will be removed.</p>
      </Dialog>
    </>
  )
}`,
    related: ['button', 'module-switcher', 'list-row'],
  },
  {
    slug: 'prose',
    name: 'Prose',
    batch: 'B',
    kind: 'html',
    className: 'ming-prose',
    exampleKey: 'ProseExample',
    exampleFile: 'ProseExample.html',
    purpose: '为中英文文章设置字号、行距、标题和引用样式。',
    intro: '给正文标上 `lang`，让浏览器为不同语言选择相应的字体。',
    structure: [
      {
        element: '<article>',
        attrs: 'class="ming-prose" lang="en" | lang="zh-CN"',
        description: '根容器；始终写 lang（en / zh-CN），决定中英文字号、行高与标题规格。可选修饰类 ming-prose--zh / --en；只包正文，不要把导航、工具栏或整页外壳放进来。',
      },
      {
        element: '<h2> / <h3>',
        attrs: '应用生成的章节标题与 id',
        description: '英文 21/17px（500，行高 1.3），中文 23/19px（400，行高 1.4）；标题锚点与目录跳转由页面生成。',
      },
      {
        element: '<p> / <ul> / <ol> / <blockquote>',
        attrs: '标准语义标签',
        description: '英文 16px（≤660px 为 15）/1.45，中文 18px（≤660px 为 17）/1.82；行宽由阅读容器限制在 76ch。',
      },
      {
        element: '<strong> / <em> / <span lang="en">',
        attrs: '语义强调与语言切换',
        description: '英文强调用 500 字重；中文强调用点线偏移；混排英文片段加 lang 回到英文字号。',
      },
      {
        element: '<a>',
        attrs: 'class="ming-link" href="…"',
        description: '正文链接沿用 Link 的下划线与焦点规格；同页锚点与文章链接都是真实 href。',
      },
      {
        element: '<code>',
        attrs: '行内代码',
        description: '等宽字形与浅底色；长标识符必须在阅读列内换行，不撑宽页面。块级代码使用 CodeBlock。',
      },
      {
        element: '<table>',
        attrs: '由应用包裹滚动容器或改用 DataTable',
        description: '正文规则只负责表格排版；宽表放在自己的横滚容器里，不要让整页横滚。',
      },
    ],
    defaults: [
      '英文正文 16px / 15px（≤660px），行高 1.45；中文 18px / 17px，行高 1.82。',
      '英文 H1/H2/H3 28/21/17px，500，行高 1.3；中文 30/23/19px，400，行高 1.4；≤660px 标题字号保持。',
      '阅读宽度最大 76ch、宽度扣除 2.8ch、顶部留白 clamp(22px, 6vh, 76px) 属于阅读容器，不属于 Prose。',
      '主题只提供字体栈，不加载字体二进制；站点继续提供已授权子集，缺字走系统回退。',
    ],
    states: [
      { name: 'en', description: '英文文章：等宽正文、英语字重与强调。' },
      { name: 'zh', description: '中文文章：楷体正文、较大字号与行高、点线强调。' },
      { name: 'mixed', description: '混排中的英文词组、时间与代码用 <span lang="en"> 或独立元素回到英文字号。' },
      { name: 'long words', description: '长代码标识符/长英文串在阅读列内换行；代码与宽表只在自身横滚。' },
    ],
    keyboard: [
      'Prose 本身不增加交互或焦点；内嵌链接按原生 Tab/Enter 行为。',
      '目录跳转与章节锚点由页面提供；Prose 不自动生成 id。',
    ],
    a11y: [
      '逐段声明正确的 lang，读屏与字体回退才能选择正确语言。',
      '标题层级连续（页面 h1 → 正文 h2 → h3），不要为了字号跳过层级。',
      '中文强调带语义标签并用点线区分，英文强调用 500；颜色不是唯一线索。',
    ],
    counterexample: {
      title: '用行内样式手写正文，并用 div 假装标题',
      wrong: `<article class="ming-prose">
  <div style="font-size: 24px; font-weight: 700">雨后的山脊</div>
  <p style="line-height: 1.4">走出树林，山脊在云后露出来。</p>
</article>`,
      why: '绕过了双语字阶与标题语义：中文正文被压成 1.4 行高，div 不是标题，页面大纲与读屏都没有章节；手机字号也不会随 660px 断点切换。',
      right: `<article class="ming-prose" lang="zh-CN">
  <h2>雨后的山脊</h2>
  <p>走出树林，<strong>山脊</strong>在云后露出来。</p>
</article>`,
      note: '只把已经处理好的正文节点交给 Prose；目录、滚动宽度、锚点与代码复制留给页面/CodeBlock。',
    },
    usage: `<article class="ming-prose" lang="en">
  <h2>A quiet morning on the trail</h2>
  <p>We left the hut before dawn. The <strong>ridge</strong> appeared through the cloud.</p>
  <blockquote>Walk slowly enough that the landscape has time to arrive.</blockquote>
</article>`,
    related: ['code-block', 'data-table', 'link', 'disclosure'],
  },
  {
    slug: 'code-block',
    name: 'CodeBlock',
    batch: 'B',
    kind: 'html',
    className: 'ming-code',
    exampleKey: 'CodeBlockExample',
    exampleFile: 'CodeBlockExample.html',
    purpose: '保留代码缩进。长行可以在代码块内横向滚动。',
    intro: '复制按钮需要页面提供点击处理。只展示代码时可以省略工具栏。',
    structure: [
      {
        element: '工具栏（可选）',
        attrs: '.ming-code-toolbar > span + button.ming-code-copy',
        description: '语言标签与 Copy 按钮；必须紧邻 <pre class="ming-code"> 之前。静态阅读可省略；复制逻辑由页面/站点脚本绑定到 .ming-code-copy。',
      },
      {
        element: '<pre>',
        attrs: 'class="ming-code" tabindex="0" aria-label="…"',
        description: '代码块同时是横滚容器（display:block; overflow-x:auto）；需要键盘横向滚动时加 tabindex="0"，并提供 aria-label 说明语言或示例名。',
      },
      {
        element: '<code>',
        attrs: '放在 pre 内',
        description: '保留空格与换行；代码由应用以文本渲染，不得把未转义的 HTML 注入。',
      },
    ],
    defaults: [
      '`pre.ming-code` 自身横滚（overflow-x: auto），长行只在代码块内滚动；页面与正文列不产生横向溢出。',
      '工具栏可选且紧邻 pre 之前；没有工具栏/复制按钮的静态代码块同样正确显示。',
      '复制是站点增强：成功给出短提示（“Copied”），失败保留原文可选择并说明；不静默失败。',
      '代码不换行；保留空白由 pre + code 的原生语义保证。',
    ],
    states: [
      { name: 'long line', description: '长行只在 pre.ming-code 内横向滚动；页面与正文列不产生横向溢出。' },
      { name: 'focus-visible', description: 'pre 带 tabindex=0 时可聚焦，2px focus 外框；方向键横向滚动。' },
      { name: 'copy success', description: 'Copy 按钮变成短提示 “Copied”，焦点留在按钮；读屏可由状态文本播报。' },
      { name: 'copy rejected', description: '提示复制失败，原文保持可选中，可手动复制；不静默失败。' },
      { name: 'static', description: '没有工具栏与复制按钮也能正确显示。' },
    ],
    keyboard: [
      'Tab 到达可滚动的 pre（tabindex=0）；方向键 / PageUp / PageDown 横向滚动代码（浏览器原生）。',
      '有工具栏时，Tab 先到语言标签之后的 Copy 按钮，Enter/Space 触发复制；成功或失败都有可读反馈。',
      '没有工具栏时，pre 之后直接是下一个可聚焦元素。',
    ],
    a11y: [
      '用 pre + code 保留空白语义；复制按钮文字即名称（Copy），图标要 aria-hidden。',
      '滚动区域有可访问名（aria-label 或关联标题）；语言标签只是文字，不依赖颜色区分。',
      '复制失败提示要说明可以手动选择原文，不要只显示 “Error”。',
    ],
    counterexample: {
      title: '用普通 div 代替 pre，且让整页横向滚动',
      wrong: `<div class="ming-code"><code>const mode = 'reading'
const lines = 120;</code></div>`,
      why: 'div 不保留换行与缩进，代码会连成一行；若再给整页加横向滚动，长行会撑宽布局。',
      right: `<div class="ming-code-toolbar">
  <span>TypeScript</span>
  <button type="button" class="ming-code-copy">Copy</button>
</div>
<pre class="ming-code" tabindex="0" aria-label="TypeScript example"><code>const mode = 'reading'
const lines = 120</code></pre>`,
      note: '工具栏紧邻 pre 之前；宽度超出时只有 pre 自身横滚；复制按钮是可选增强，失败时仍可选中原文。',
    },
    usage: `<div class="ming-code-toolbar">
  <span>TypeScript</span>
  <button type="button" class="ming-code-copy">Copy</button>
</div>
<pre class="ming-code" tabindex="0" aria-label="TypeScript example"><code>const mode = 'reading'
const lines = 120</code></pre>`,
    related: ['prose', 'button', 'dialog'],
  },
  {
    slug: 'data-table',
    name: 'DataTable',
    batch: 'B',
    kind: 'html',
    className: 'ming-table',
    exampleKey: 'DataTableExample',
    exampleFile: 'DataTableExample.html',
    purpose: '用表格比较多列数据。把数值列右对齐，更容易看出大小差异。',
    intro: '用 `caption` 说明表格内容，用 `scope` 标明表头对应的行或列。',
    structure: [
      {
        element: '<table>',
        attrs: 'class="ming-table" tabindex="0" aria-label="…"',
        description: '原生表格，同时是横滚容器；只有需要横滚时才加 tabindex="0"，并用 aria-label/caption 提供名称。不要在外层再包滚动 div。',
      },
      {
        element: '<caption>',
        attrs: '表格标题',
        description: '说明表格内容（合成数据也要说明）；保留可见或视觉隐藏的 caption，或用 aria-label 提供名称。',
      },
      {
        element: '<thead> <tr> <th>',
        attrs: 'scope="col"',
        description: '每个列头一个 th scope=col；表头不只是加粗的 td。',
      },
      {
        element: '<tbody> <tr> <th>',
        attrs: 'scope="row"',
        description: '每行第一个单元格作为行头（模型名、指标名）时用 th scope=row；纯数值行可省略行头。',
      },
      {
        element: '<td>',
        attrs: 'class="num" 或 data-align="right" / align="right"',
        description: '数值列：右对齐并使用等宽数字；单位写进单元格文本，空值用 “—”。',
      },
    ],
    defaults: [
      '`table.ming-table` 自带 display:block、overflow-x:auto、max-width:100%，就是滚动容器；不自建外层 wrapper。',
      '表头单元格使用 `<th scope="col">`，行头使用 `<th scope="row">`；不省略 caption 或 aria-label。',
      '数值列建议加 `.num`；`[data-align="right"]` 与 `align="right"` 也可识别。',
      '需要横滚时给 `table.ming-table` 加 `tabindex="0"`；表格没有自定义键盘交互，单元格内链接保留原生行为。',
    ],
    states: [
      { name: 'default', description: '细线分隔行列，表头下 1px 强线，数值列右对齐。' },
      { name: 'narrow / scroll', description: '320/390px 时只有 table.ming-table 自身横滚；它带可访问名，可 Tab 聚焦后用方向键滚动，页面不横滚。' },
      { name: 'long cell', description: '长文本在单元格内换行，不把列宽撑出容器；数值不换行。' },
      { name: 'empty / loading', description: '空结果用 EmptyState 或 caption 说明；加载/失败用 Notice，不用 0 行表格冒充。' },
    ],
    keyboard: [
      '表格本身没有自定义键盘模型；Tab 不进普通单元格。',
      '需要横滚时，table.ming-table 带 tabindex="0"，Tab 聚焦后方向键滚动；不需要横滚时可不加 tabindex。',
      '单元格内的链接/按钮（如有）按原生 Tab/Enter 到达和激活。',
    ],
    a11y: [
      'caption 或 aria-label + th scope 建立行/列关联；列头与行头都用 th，不只用样式加粗。',
      '数值对齐只是视觉辅助，含义写在文本里（120 ms，而不是只写 120 或靠颜色）。',
      '滚动区域就是表格自身：带可访问名与 tabindex，键盘用户不会漏掉被裁掉的列。',
    ],
    counterexample: {
      title: '全用 td 的表格，数值左对齐且没有名称',
      wrong: `<table class="ming-table">
  <tr><td>Model</td><td>Median</td><td>P95</td></tr>
  <tr><td>Study Mono</td><td>120</td><td>240</td></tr>
</table>`,
      why: '表头是 td，没有 scope 与 caption/aria-label：读屏无法把 “120” 与 Median 列关联；缺少 thead/tbody 结构，数值列左对齐不便逐列比较，横滚时也没有可访问名。',
      right: `<table class="ming-table" tabindex="0" aria-label="Request latency">
  <caption>请求耗时（毫秒）</caption>
  <thead>
    <tr>
      <th scope="col">Model</th>
      <th scope="col" class="num">Median</th>
      <th scope="col" class="num">P95</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Index</th>
      <td class="num">120</td>
      <td class="num">240</td>
    </tr>
  </tbody>
</table>`,
      note: '表头与行头用 th + scope；数值列右对齐；横滚只发生在 table.ming-table 自身，不再套额外容器。',
    },
    usage: `<table class="ming-table" tabindex="0" aria-label="Request latency">
  <caption>请求耗时（毫秒）</caption>
  <thead>
    <tr>
      <th scope="col">Model</th>
      <th scope="col" class="num">Median</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Index</th>
      <td class="num">120</td>
    </tr>
  </tbody>
</table>`,
    related: ['prose', 'list-row', 'empty-state'],
  },
]

export const COMPONENT_SLUGS = COMPONENT_DOCS.map((doc) => doc.slug)
export const COMPONENT_NAMES = COMPONENT_DOCS.map((doc) => doc.name)

export function getComponentDoc(slug: string): ComponentDoc | undefined {
  return COMPONENT_DOCS.find((doc) => doc.slug === slug)
}
