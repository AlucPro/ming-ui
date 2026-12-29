// Source of truth for the 15 component documentation pages. Each entry spells
// out purpose, API/structure, defaults, states, keyboard semantics, a
// counterexample with a corrected version and a copyable usage snippet.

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
    purpose: '给文章标题或正文里的文字加上链接，读者就能复制地址或在新标签页打开。',
    intro: '把链接指向具体页面或段落。保存、删除等操作用 `Button`。',
    structure: [
      {
        element: '<a>',
        attrs: 'class="ming-link" href="…"',
        description: '把网址或同页锚点写进 `href`，浏览器会处理跳转。',
      },
      {
        element: '链接文本',
        attrs: '描述目标的文字',
        description: '单独读链接文字也应该知道去向。用“查看组件目录”代替“点击这里”。',
      },
      {
        element: '外链提示',
        attrs: 'target="_blank" rel="noopener noreferrer"',
        description: '另开标签页时，除了箭头 ↗，还要在文字或 `aria-label` 里说明打开方式。',
      },
    ],
    defaults: [
      '链接保留原生 `<a>` 的行为。右键可复制地址，也可以选择在新标签页打开。',
      '主题只影响外观，跳转和下载由浏览器按链接属性处理。',
      '通常沿用当前标签页。站外链接需要另开时，设置 `target="_blank"` 和 `rel="noopener noreferrer"`。',
    ],
    states: [
      { name: 'default', description: '链接沿用周围的文字颜色，下面有一条 1px 的实线。' },
      { name: 'hover / focus-visible', description: '悬停或用键盘聚焦时，文字变成主题强调色，下划线加粗到 2px。' },
      { name: 'focus（键盘）', description: '焦点框宽 2px，距文字 3px。在滚动区域里检查边缘是否显示完整。' },
      { name: 'visited', description: '访问过的链接保持原来的颜色。' },
      { name: '不可用', description: '`<a>` 不支持 `disabled`。目标暂不可用时显示普通文字，或先隐藏这一项。' },
    ],
    keyboard: [
      '用 Tab 向后移动焦点，用 Shift+Tab 返回上一个控件。',
      '按 Enter 打开链接，浏览器会遵循用户的标签页设置。',
      '空格通常滚动页面，不会打开链接。',
    ],
    a11y: [
      '读屏软件会读出链接文字。装饰性图标可以用 `aria-hidden="true"` 隐藏。',
      '如果使用 `aria-label`，请把链接文字一并写进去，例如 “Release notes (opens in a new tab)”。',
      '在列表里给 `ListRow` 传入 `href`，标题就会变成链接。链接内不要再放按钮或其他链接。',
    ],
    counterexample: {
      title: '只给 span 绑定点击事件',
      wrong: `<span class="ming-link" onclick="location.href='/blog/'">Read the blog</span>`,
      why: '按 Tab 会跳过这个 `span`。读者也无法从右键菜单复制链接地址或在新标签页打开。',
      right: `<a class="ming-link" href="/blog/">Read the blog</a>`,
      note: '在 `<a>` 上添加额外的点击处理即可，保留 `href` 让原生操作继续生效。',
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
    purpose: '用按钮保存草稿、预览内容或提交表单。打开网址请用 Link。',
    intro: '在示例中点 Publish，再试着点第二次。点 Finish publishing 后，发布按钮才会恢复。',
    props: [
      { name: 'children', type: 'ReactNode', defaultValue: '—', required: true, description: '用动作和对象给按钮命名，例如 “Save draft”。' },
      { name: 'variant', type: "'plain' | 'primary' | 'danger'", defaultValue: "'plain'", description: '次要操作用 `plain`，主要操作用 `primary`，删除等有风险的操作用 `danger`。' },
      { name: 'busy', type: 'boolean', defaultValue: 'false', description: '处理请求时设为 `true`，按钮会暂时禁用并标记 `aria-busy`。' },
      { name: 'busyLabel', type: 'ReactNode', defaultValue: '未传时保留 children', description: '处理期间显示的文字，例如 “Publishing…”。省略时保留原来的按钮文字。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用按钮。点击或按键都不会执行操作。' },
      { name: 'type', type: "'button' | 'submit' | 'reset'", defaultValue: "'button'", description: '原生按钮类型。提交表单必须显式写 type="submit"。' },
      { name: 'onClick', type: '(event: MouseEvent<HTMLButtonElement>) => void', defaultValue: '—', description: '点击或用键盘激活按钮时调用。忙碌或禁用期间不会触发。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '附加样式类。请保留键盘焦点样式。' },
      { name: 'ref', type: 'Ref<HTMLButtonElement>', defaultValue: '—', description: '指向原生按钮。可用作 `Dialog` 的 `initialFocus` 或 `returnFocus`。' },
    ],
    defaults: [
      '默认使用 `plain`。一组按钮通常只需要一个 `primary`。',
      '按钮的 `type` 默认为 `button`，在表单里不会意外提交。',
      '`busy` 默认为 `false`。请求开始时由页面设为 `true`，成功或失败后都要恢复。',
      '`disabled` 默认为 `false`。即使请求结束，只要 `disabled` 仍为 `true`，按钮就不能操作。',
    ],
    states: [
      { name: 'default / hover', description: '普通按钮的文字带下划线，主按钮是深底白字，危险操作用警示色。悬停时文字或背景变为强调色。' },
      { name: 'focus-visible', description: '键盘聚焦时，按钮外侧会出现宽 2px、距离 3px 的焦点框。' },
      { name: 'busy', description: '按钮带有 `aria-busy="true"`，显示 `busyLabel` 或原有文字。再次点击不会重复提交。' },
      { name: 'disabled', description: '禁用时没有悬停反馈，按 Tab 也会跳过按钮。' },
      { name: 'danger', description: '`danger` 只改变外观。需要确认的操作请配合 `Dialog`，让取消按钮先获得焦点。' },
    ],
    keyboard: [
      '用 Tab 或 Shift+Tab 移动焦点，按 Enter 或空格执行一次操作。',
      '忙碌或禁用时，Tab 会跳过按钮，调用按钮的 `click()` 也不会触发 `onClick`。',
      '仅用图标时，请提供 `aria-label` 说明按钮的用途。',
    ],
    a11y: [
      '组件使用原生 `<button>`，浏览器会处理按键、焦点和表单提交。',
      '用 `busyLabel` 说明正在做什么。完成后可以用 `Notice` 告诉用户结果。',
      '确认危险操作时，写清要删除的对象。例如用 “Delete draft” 代替 “OK”。',
    ],
    counterexample: {
      title: '用 div 保存草稿',
      wrong: `<div class="ming-button ming-button--primary" onclick="save()">Save draft</div>`,
      why: '只给 `div` 绑定点击事件，键盘用户就无法用 Tab 找到它，也无法按 Enter 或空格保存。',
      right: `<Button variant="primary" busy={saving} busyLabel="Saving…" onClick={save}>
  Save draft
</Button>`,
      note: '普通保存可以直接绑定 `onClick`。需要触发表单的 `onSubmit` 时，显式传入 `type="submit"`。',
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
    purpose: '输入关键词搜索列表。清空搜索框后，焦点留在原处，可以继续输入。',
    intro: '用 `value` 显示当前搜索词。中文输入法选词时，先更新输入框，等 `onCompositionChange(false)` 再发请求。',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: '作为 `aria-label` 传给输入框。需要可见标签时，另加 `<label>` 并用 `id` 关联。' },
      { name: 'value', type: 'string', defaultValue: '—', required: true, description: '当前搜索词，由页面保存。' },
      { name: 'onValueChange', type: '(value: string) => void', defaultValue: '—', required: true, description: '输入内容变化时收到新值。用户删完最后一个字时收到一次空字符串。' },
      { name: 'onClear', type: '() => void', defaultValue: '—', description: '用户把非空输入清空时额外调用一次。组合输入期间或页面直接重置 `value` 时不调用。' },
      { name: 'onCompositionChange', type: '(composing: boolean) => void', defaultValue: '—', description: '输入法开始组词时收到 `true`，选词结束时收到 `false`。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁止编辑。Tab 会跳过输入框。' },
      { name: 'placeholder', type: 'string', defaultValue: '—', description: '输入前显示的提示，例如 “Title or keyword”。仍需提供 `label`。' },
      { name: 'name', type: 'string', defaultValue: '—', description: '原生 name 属性，供表单使用。' },
      { name: 'id', type: 'string', defaultValue: '—', description: '原生输入框的 ID，默认不生成。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到原生 input.ming-search。' },
      { name: 'ref', type: 'Ref<HTMLInputElement>', defaultValue: '—', description: '指向原生输入框。外部清空按钮可以用它把焦点送回输入框。' },
    ],
    defaults: [
      '页面通过 `value` 和 `onValueChange` 控制输入内容。',
      '组件渲染一个原生搜索框。是否显示内置清空按钮由浏览器决定。',
      '清空时先调用 `onValueChange("")`，再调用可选的 `onClear()`。只需在前一个回调里更新搜索词。',
      '组合输入期间仍会报告文字变化，暂时清空拼音不会触发 `onClear`。',
      '输入框默认可编辑。传入 `disabled` 可暂时禁止输入。',
    ],
    states: [
      { name: 'empty', description: '若设置了 `placeholder`，输入前会显示提示。' },
      { name: 'typing', description: '页面收到 `onValueChange` 后更新搜索词，按需筛选或查询。' },
      { name: 'composing（IME）', description: '收到 `onCompositionChange(true)` 后，可暂缓查询，避免把尚未选定的拼音当作搜索词。' },
      { name: 'cleared by user', description: '点浏览器的清空按钮或删完最后一个字，焦点仍留在输入框。' },
      { name: 'disabled', description: '已输入的内容仍然可见，但无法编辑。' },
      { name: 'controlled update', description: '试试示例中的 Clear from outside。输入框会清空，`onClear` 计数保持不变。' },
    ],
    keyboard: [
      '按 Tab 进入搜索框，再按一次移到下一个控件。',
      '选中全部文字后按 Backspace 或 Delete 清空，随后可直接输入新词。',
      '输入法正在选词时，把空格和 Enter 留给输入法。页面不要据此提交搜索。',
      'Esc 是否清空输入框取决于浏览器和操作系统，组件没有注册全局快捷键。',
    ],
    a11y: [
      '用 `label` 说明可以搜什么，例如“按文章标题搜索”。',
      '另设清空按钮时，给它明确的名称，并在清空后把焦点还给输入框。',
      '用 `<output>` 或 `role="status"` 报告匹配数量，避免每次输入都重读整个列表。',
    ],
    counterexample: {
      title: '只有 placeholder 的搜索框',
      wrong: `<input type="search" placeholder="Search posts" />`,
      why: '输入后占位文字会消失。给输入框一个稳定的名称，方便使用读屏软件或语音控制的用户找到它。',
      right: `<SearchField
  label="Search posts"
  value={query}
  placeholder="Title or keyword"
  onValueChange={setQuery}
  onCompositionChange={setComposing}
/>`,
      note: '`onValueChange` 已经能更新搜索词。需要记录用户主动清空的次数时，再加 `onClear`。',
    },
    usage: `import { useState } from 'react'
import { SearchField } from '@alucpro/ming-ui-react'

export function PostSearch() {
  const [query, setQuery] = useState('')
  return (
    <SearchField
      label="Search posts"
      value={query}
      placeholder="Title or keyword"
      onValueChange={setQuery}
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
    intro: '选 All years 不限年份。选 Undated 只看缺少日期的文章。',
    structure: [
      {
        element: '<select>',
        attrs: 'class="ming-select" aria-label="Topic" name="topic"',
        description: '给原生 `<select>` 配一个可见标签。没有位置放标签时，可用 `aria-label` 命名。',
      },
      {
        element: '<label for="…"> + <select id="…">',
        attrs: 'for / id',
        description: '把 `<label>` 的 `for` 设为选择框的 `id`，点标签也能聚焦。',
      },
      {
        element: '<option value="">',
        attrs: 'All topics / All years',
        description: '示例用空字符串表示不限年份，页面筛选时跳过这一条件。',
      },
      {
        element: '<option value="undated">',
        attrs: 'Undated',
        description: '给无日期文章单独的值 `undated`，这样它能与主题筛选一起使用。',
      },
      {
        element: 'name / disabled',
        attrs: '原生属性',
        description: '提交表单时，`name` 是字段名。禁用的选择框不能修改，Tab 也会跳过它。',
      },
    ],
    defaults: [
      '移动设备上可以直接使用系统选择器。菜单外观和按键操作取决于浏览器。',
      '一般会选中第一个可用选项。需要预选其他项时，由页面设置初始值。',
      '选项变化后，在 `change` 事件里重新筛选。其他条件会保留，除非页面主动清除。',
      '这里使用浏览器原生菜单。需要输入任意关键词时，另加 `SearchField`。',
    ],
    states: [
      { name: 'default', description: '选择框显示当前选项，边框宽 1px。' },
      { name: 'focus-visible', description: '键盘聚焦时，焦点框距边缘 3px，宽 2px。' },
      { name: 'hover', description: '指针停留不会改变选择。' },
      { name: 'disabled', description: '禁用后无法展开选项，Tab 会跳过选择框。' },
      { name: 'changed', description: '按新的条件筛选。没有匹配项时，用 `EmptyState` 说明原因。' },
    ],
    keyboard: [
      'Tab / Shift+Tab 到达与离开。',
      '多数桌面浏览器支持用空格或 Alt+↓ 展开，方向键移动，Enter 确认，Esc 取消。以系统行为为准。',
      '输入首字母可跳到匹配选项（浏览器原生行为）。',
    ],
    a11y: [
      '用“年份”给控件命名。选中 2026 后，原先显示的 All years 就看不到了。',
      '用年份、主题名等能直接看懂的文字标注选项，避免只显示内部编号。',
      '原生选择框自带焦点和键盘操作。仅给 `div` 添加 `role="listbox"` 无法得到这些行为。',
    ],
    counterexample: {
      title: '“全部”和“无日期”共用空值',
      wrong: `<select class="ming-select">
  <option value="">All topics</option>
  <option value="">Undated</option>
</select>`,
      why: '用户选了 Undated，页面读到的仍然是空字符串，结果会包含所有年份。这个选择框也缺少标签。',
      right: `<label for="post-year">Year</label>
<select id="post-year" name="year" class="ming-select">
  <option value="">All years</option>
  <option value="2026">2026</option>
  <option value="undated">Undated</option>
</select>`,
      note: '给年份选择框加上标签，再根据不同的值筛选。选 Undated 时保留无日期文章，同时应用其他筛选条件。',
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
    purpose: '用一排按钮切换筛选条件，例如在文章、私密文章和回收站之间切换。',
    intro: '想让人一眼看到全部选项时用 `FilterGroup`。选项太多时改用 `Select`。',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: '给整组按钮命名，例如“按文章状态筛选”。' },
      { name: 'items', type: '{ value: string; label?: ReactNode; disabled?: boolean }[]', defaultValue: '—', required: true, description: '每项的 `value` 必须唯一。省略 `label` 时显示 `value`。单独禁用某项可设 `item.disabled`。' },
      { name: 'value', type: 'string', defaultValue: '—', required: true, description: '当前选项的值，由页面保存。' },
      { name: 'onChange', type: '(value: string) => void', defaultValue: '—', required: true, description: '点击可用选项时收到它的值，包括再次点击当前项。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '禁用整组按钮，Tab 会跳过这一组。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到组容器。' },
      { name: 'id', type: 'string', defaultValue: '—', description: '可选，透传到 role="group" 的容器。' },
    ],
    defaults: [
      '将 `value` 设为其中一个选项的值。只有匹配的按钮标记 `aria-pressed="true"`。如果没有匹配项，所有按钮都显示为未选中。',
      '按钮的 `type` 是 `button`，在表单里切换选项不会提交表单。',
      '切换时默认保留关键词。需要清空时，在页面的 `onChange` 中处理。',
      '按 Tab 逐个访问按钮，不用方向键切换。',
    ],
    states: [
      { name: 'selected', description: '文字加深，下划线与文字的距离变大。读屏软件能读出已按下的状态。' },
      { name: 'unselected', description: '文字颜色较浅，`aria-pressed` 为 `false`。' },
      { name: 'hover', description: '文字变为强调色，选中项保持不变。' },
      { name: 'focus-visible', description: '焦点框宽 2px，距离按钮 3px。检查滚动容器是否裁掉外框。' },
      { name: 'disabled', description: '所有按钮原生 disabled，不可点击、Tab 跳过。' },
      { name: 'same-item click', description: '再次点击当前项仍会调用一次 `onChange`。如果不需要刷新，可在回调中比较新旧值。' },
    ],
    keyboard: [
      '用 Tab 和 Shift+Tab 在可用的按钮之间移动。',
      '按空格或 Enter 选择当前聚焦的选项，焦点留在按钮上。',
      '方向键仍可用于滚动页面。',
    ],
    a11y: [
      '`role="group"` 和 `aria-label` 标明组名。按钮用 `aria-pressed` 报告是否选中。',
      '按钮文字要说明筛选条件，例如“私密文章”和“回收站”。',
      '同页有多组筛选时，分别标明用途，例如“文章状态”和“发布时间”。',
    ],
    counterexample: {
      title: '给筛选按钮加上 tab 角色',
      wrong: `<div role="tablist" aria-label="Post groups">
  <button role="tab" aria-selected="true">Posts</button>
  <button role="tab" aria-selected="false">Private</button>
</div>`,
      why: '选项卡通常对应独立面板，用户会尝试用方向键切换。这里的按钮筛选同一份列表，按 Tab 逐个访问即可。',
      right: `<FilterGroup
  label="Post groups"
  items={groups}
  value={group}
  onChange={(next) => {
    if (next !== group) setQuery('')
    setGroup(next)
  }}
/>`,
      note: '这段代码只在切换分组时清空搜索词。再次点当前项，输入的内容仍在。',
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
    intro: '勾选示例中的 Sticky toolbar，再滚动下方的区域。工具栏会停在这个区域顶部。',
    props: [
      { name: 'leading', type: 'ReactNode', defaultValue: '—', description: '排在操作按钮前面的内容，常用 `FilterGroup` 或 `SearchField`。' },
      { name: 'actions', type: 'ReactNode', defaultValue: '—', description: '放置预览、新建或导出按钮。通常只突出一个主要操作。' },
      { name: 'sticky', type: 'boolean', defaultValue: 'false', description: '让工具栏在滚动时停在容器顶部。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到根容器。' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '显示在 `leading` 和 `actions` 之后的内容。' },
    ],
    defaults: [
      '内容按 `leading`、`actions`、`children` 的顺序排列和换行。',
      '默认随页面滚动。启用 `sticky` 后，工具栏使用 `position: sticky`、`top: 0` 和 `z-index: 10`。',
      '容器保留内部控件各自的键盘操作。',
    ],
    states: [
      { name: 'default', description: '空间足够时，筛选和操作排在同一行，相邻控件至少相隔 12px。' },
      { name: 'wrapped', description: '宽度不够就换行。操作按钮仍然排在筛选控件后面。' },
      { name: 'sticky', description: '工具栏换行后会变高。给滚动区域留出足够空间，避免遮住当前焦点。' },
      { name: 'disabled / busy', description: '需要暂停操作时，分别禁用相应的按钮或输入框。' },
    ],
    keyboard: [
      'Tab 先经过筛选区，再到操作区。工具栏本身不接收焦点。',
      '方向键由当前控件处理，例如在下拉框里移动选项。',
      '缩窄窗口后再按 Tab，检查焦点顺序以及吸顶工具栏下方的控件是否可见。',
    ],
    a11y: [
      '这里是普通布局容器。只有实现了对应的方向键导航时，才考虑使用 `role="toolbar"`。',
      '分别给控件命名。筛选组用 `label` 说明用途，按钮文字写清动作。',
    ],
    counterexample: {
      title: '用 CSS 顺序把按钮移到筛选项前面',
      wrong: `<div class="ming-toolbar" style="display:flex; flex-direction:row-reverse">
  <button class="ming-button ming-button--primary">+ New post</button>
  <div role="group" aria-label="Post groups">…</div>
</div>`,
      why: '按钮虽然显示在前面，按 Tab 时仍会先到筛选项。换行后，焦点可能会从第二行跳到第一行。',
      right: `<Toolbar
  leading={<FilterGroup label="Post groups" items={groups} value={group} onChange={setGroup} />}
  actions={<Button variant="primary" onClick={createPost}>+ New post</Button>}
/>`,
      note: '让源码顺序与阅读顺序一致。只需把按钮靠右时，可以用 `justify-content` 调整对齐。',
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
    purpose: '列表行可以显示文章链接、可操作的任务或一条只读记录。',
    intro: '传 `href` 时只有标题是链接。传 `onActivate` 时整行都是按钮。两者都省略就得到静态行。',
    props: [
      { name: 'title', type: 'ReactNode', defaultValue: '—', required: true, description: '行标题，也是链接或按钮名称的主要内容。' },
      { name: 'meta', type: 'ReactNode', defaultValue: '—', description: '时间、日期等附注，例如 2026-11-02 或 10:24。' },
      { name: 'trailing', type: 'ReactNode', defaultValue: '—', description: '行尾的状态文字，例如 Published、Failed 或 Queued。这里不要放按钮或链接。' },
      { name: 'href', type: 'string', defaultValue: '—', description: '标题链接的目标地址，不能和 `onActivate` 同时使用。' },
      { name: 'onActivate', type: '() => void', defaultValue: '—', description: '点击整行或用键盘激活时执行的操作，不能和 `href` 同时使用。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '仅禁用整行按钮，对标题链接无效。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '附加在 `<li>` 上的样式类，可用来突出当前行。' },
      { name: 'lang', type: 'string', defaultValue: '—', description: '设置标题的语言，例如 `zh-CN` 或 `en`。浏览器和读屏软件据此选择字体和读音。' },
      { name: 'target', type: 'string', defaultValue: '—', description: '链接的打开方式。另开标签页时，请提前告诉读者。' },
      { name: 'rel', type: 'string', defaultValue: '—', description: '链接的 `rel` 属性。另开标签页时建议使用 `noopener noreferrer`。' },
    ],
    defaults: [
      '省略 `href` 和 `onActivate` 时没有点击行为。',
      '链接行只把标题放进 `<a>`，日期和状态保持为普通文字。',
      '操作行用一个 `<button type="button">` 包住内容，默认可用。',
      '行尾适合显示状态。把额外操作放在独立的按钮上。',
    ],
    states: [
      { name: 'link row', description: '悬停或聚焦时，标题变为强调色，下划线加粗。右键可以复制链接地址。' },
      { name: 'action row', description: '悬停时整行背景变化，点击任意位置都能触发这行的操作。' },
      { name: 'selected', description: '页面保存选中项。可以通过 `className` 突出它，并用文字说明选中了哪一项。' },
      { name: 'disabled', description: '禁用的操作行不响应悬停，按 Tab 会跳过。' },
      { name: 'long title', description: '长标题可以换行。试着缩窄窗口，检查日期和行尾状态是否仍然可见。' },
    ],
    keyboard: [
      '在链接行按 Tab 聚焦标题，按 Enter 打开链接。',
      '在操作行按 Enter 或空格执行一次操作。禁用的行不接收焦点。',
      '静态行不需要额外的 Tab 停留点。',
    ],
    a11y: [
      '要保留在新标签页打开、复制地址等操作，请使用 `href`。',
      '整行按钮的名称包含标题、附注和状态。把最能区分各行的内容写进标题。',
      '保留 `<li>` 的列表项语义。链接和按钮会处理键盘操作。',
    ],
    counterexample: {
      title: '把删除按钮放在整行可点击的容器里',
      wrong: `<div onClick={openPost}>
  <a href="/blog/quiet-reading-list">Designing a quiet reading list</a>
  <button onClick={remove}>Delete</button>
</div>`,
      why: '点击删除时可能同时打开详情。键盘用户也很难判断焦点停在哪个操作上。',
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
      note: '把删除、恢复等操作移到行外，例如放进选中任务后的工具栏。',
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
    purpose: '用简短的提示告诉用户保存是否成功，或刷新失败后还能查看哪些内容。',
    intro: '保存完成时用 `status`。操作受阻、需要立即处理时用 `error`，并说明接下来能做什么。',
    props: [
      { name: 'kind', type: "'status' | 'error'", defaultValue: "'status'", description: '普通消息用 `status`，需要立即播报的错误用 `error`。' },
      { name: 'message', type: 'ReactNode', defaultValue: '—', required: true, description: '说明结果。刷新失败时可写“列表未更新，仍显示 10:24 的记录”。' },
      { name: 'action', type: 'string', defaultValue: '—', description: '按钮文字，例如“重试”或“查看日志”。要同时提供 `onAction`。' },
      { name: 'onAction', type: '() => void', defaultValue: '—', description: '点击提示旁的按钮时调用。请求进行中可用 `disabled` 防止重复提交。' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: '暂时禁用操作按钮，提示文字仍可读。' },
      { name: 'id', type: 'string', defaultValue: '—', description: '提示元素的 ID。其他控件可通过 `aria-describedby` 引用这段说明。' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '主要消息后的补充信息，例如上次检查时间或帮助链接。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到根元素。' },
    ],
    defaults: [
      '默认提示带有 `role="status"`。传 `kind="error"` 后改为 `role="alert"`。',
      '同时传入 `action` 和 `onAction` 才显示按钮。',
      '按钮默认可用。禁用后 Tab 会跳过按钮。',
      '何时更新消息、如何重试由页面决定。',
    ],
    states: [
      { name: 'status', description: '显示普通消息，例如“草稿已保存”。也可以附上查看日志的按钮。' },
      { name: 'error', description: '说明哪个操作失败了、哪些内容还在。组件不会自动重试。' },
      { name: 'with action', description: '操作按钮可以用鼠标或键盘触发。' },
      { name: 'unpaired action', description: '只给出按钮文字、没有提供回调时，页面上只显示提示。' },
      { name: 'disabled', description: '正在请求或已确定无法重试时停用按钮，消息仍可读。联网后恢复按钮，用 status 提醒用户列表尚未更新。' },
      { name: 'long message', description: '长消息自然换行，动作按钮不被挤出或遮住。' },
    ],
    keyboard: [
      '提示本身不接收焦点。按 Tab 移到按钮，按 Enter 或空格执行操作。',
      '停用的动作按钮退出 Tab 顺序。重试成功后若按钮消失，页面应让焦点回到刷新入口，除非用户已移到其他控件。',
      '重试前后都要能继续用键盘操作。可以在示例中按 Tab 找到 Retry，再按 Enter 查看重试次数。',
    ],
    a11y: [
      '用文字说明失败原因。原因不明时，只写能确认的结果。',
      '按钮上的文字也是读屏软件读出的名称，例如“查看日志”。',
      '避免在每次刷新时重复播报同一个错误。',
    ],
    counterexample: {
      title: '用普通消息报告刷新失败，却只给了按钮文字',
      wrong: `<Notice kind="status" message="Refresh failed." action="Retry" />`,
      why: '使用 `status` 时，这条需要立即处理的错误可能要等到读屏软件空闲时才播报。缺少 `onAction` 还会让重试按钮消失。',
      right: `<Notice
  kind="error"
  message="Refresh failed. Showing results from 10:24."
  action="Retry"
  onAction={retry}
/>`,
      note: '刷新失败时保留旧列表和输入，重试沿用当前查询。只有收到新的结果，才更新显示时间。',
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
    purpose: '列表为空时，告诉用户还没有内容，还是没有匹配的结果。',
    intro: '在示例里切换 Empty library 和 No matches，看看什么时候适合新建文章，什么时候应该清空搜索。',
    props: [
      { name: 'reason', type: "'empty' | 'filtered'", defaultValue: "'empty'", description: '`empty` 表示没有数据，`filtered` 表示有数据但没有匹配项。组件会把这个值写入 `data-reason`。' },
      { name: 'message', type: 'ReactNode', defaultValue: '—', required: true, description: '解释为什么列表是空的，例如“没有符合这些条件的文章”。' },
      { name: 'action', type: 'ReactNode', defaultValue: '—', description: '可选的按钮或链接，例如新建文章或清空搜索。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到根元素。' },
      { name: 'id', type: 'string', defaultValue: '—', description: '可选 id。' },
      { name: 'hidden', type: 'boolean', defaultValue: 'false', description: '传入 `true` 可隐藏提示，同时保留这个元素。' },
    ],
    defaults: [
      '`reason` 默认是 `empty`。组件将说明文字放在 `<p class="ming-empty">` 中。',
      '省略 `action` 时只显示说明文字。',
      '等请求成功返回后，再判断应该显示列表还是空结果。',
    ],
    states: [
      { name: 'empty library', description: '还没有文章时，可以提供“新建文章”按钮。' },
      { name: 'filtered', description: '有文章但没有匹配项时，提供“清空搜索”或“清除筛选条件”。' },
      { name: 'no action', description: '如果用户无需做任何事，一句说明即可。' },
      { name: 'loading / error', description: '等待请求时显示进度。请求失败时用 `Notice` 说明如何重试。' },
    ],
    keyboard: [
      'Tab 会跳过提示文字，直接到可用的按钮或链接。',
      '清空搜索后，页面需要把焦点送回搜索框，用户就能继续输入。',
    ],
    a11y: [
      '`data-reason` 不会代替说明文字。请在 `message` 中写明没有数据还是没有匹配项。',
      '零条结果是正常情况，无需用 `role="alert"` 打断读屏。',
      '按钮名称应说明会清除什么，例如“清空搜索词”或“重置全部条件”。',
    ],
    counterexample: {
      title: '请求还没完成就显示“没有文章”',
      wrong: `{loading ? (
  <EmptyState reason="empty" message="No posts yet." action={<Button>+ New post</Button>} />
) : (
  rows.map((row) => <ListRow key={row.id} {...row} />)
)}`,
      why: '加载期间显示“没有文章”，会让读者误以为列表真的空了，还可能引导他们去新建文章。',
      right: `{status === 'loading' ? (
  <Notice kind="status" message="Loading posts…" />
) : status === 'error' ? (
  <Notice kind="error" message="Couldn't load posts." action="Retry" onAction={load} />
) : totalPosts === 0 ? (
  <EmptyState reason="empty" message="No posts yet." />
) : rows.length === 0 ? (
  <EmptyState
    reason="filtered"
    message="No posts match these filters."
    action={<Button onClick={clearAndFocus}>Clear search</Button>}
  />
) : (
  rows.map((row) => <ListRow key={row.id} {...row} />)
)}`,
      note: '先处理加载和错误，再区分没有文章和没有匹配项。只有清空条件能找回内容时才显示清空按钮。',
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
    purpose: '用一组导航链接在工作区之间切换。收起时，按钮上显示当前工作区的名字。',
    intro: '试着展开 Writing，再点 Writing。菜单会收起，当前页面不会重新加载。',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: '按钮的可访问名称。建议包含当前工作区名，例如“写作，切换工作区”。' },
      { name: 'current', type: 'string', defaultValue: '—', required: true, description: '当前模块的 ID。组件在 `links` 中查找对应项，显示它的名称。' },
      { name: 'links', type: '{ id: string; label: ReactNode; href: string }[]', defaultValue: '—', required: true, description: '按显示顺序提供每个模块的 `id`、`label` 和 `href`。' },
      { name: 'onOpenChange', type: '(open: boolean) => void', defaultValue: '—', description: '展开时收到 `true`，收起时收到 `false`。组件自行管理开合状态。' },
      { name: 'menuLabel', type: 'string', defaultValue: "'Modules'", description: '导航区域的名称。页面上有多个切换器时，用不同的名称区分它们。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '追加到根容器。' },
    ],
    defaults: [
      '菜单默认收起，导航区域的默认名称是 “Modules”。',
      '按钮显示当前项的名称。找不到对应项时，直接显示 `current` 的值。',
      '点当前项会收起菜单，把焦点送回按钮。点其他项会打开对应链接。',
      '点击组件外部或把焦点移出组件，菜单会自动收起。',
    ],
    states: [
      { name: 'closed', description: '导航区仍在页面中，用 `hidden` 隐藏。按 Tab 会跳过其中的链接。' },
      { name: 'open', description: '链接显示在按钮下方，`aria-expanded` 变为 `true`。' },
      { name: 'current item click', description: '点击当前项会保留页面上的输入和选择。' },
      { name: 'Esc', description: '收起菜单，焦点回到按钮。' },
      { name: 'outside click / focus out', description: '菜单收起，焦点留在用户刚选中的控件上。' },
      { name: 'two instances', description: '每个切换器都有独立的导航 ID。打开另一个时，焦点移出原来的切换器，原菜单随之收起。' },
    ],
    keyboard: [
      '在按钮上按 Enter 或空格展开，再按一次收起。',
      '菜单展开后，按 Tab 逐个浏览链接，按 Enter 打开。',
      '在组件内按 Esc 收起菜单，焦点回到按钮。',
      '按 Tab 离开切换器时，焦点继续移向下一个控件。',
    ],
    a11y: [
      '按钮用 `aria-expanded` 报告开合状态，用 `aria-controls` 关联导航区。',
      '除可见的勾号外，当前链接还带有 `aria-current="page"`。',
      '这里是普通导航链接，保留原生链接语义，不需要 `role="menuitem"`。',
    ],
    counterexample: {
      title: '只给外层容器绑定点击事件',
      wrong: `<div class="ming-modules" onClick={() => setOpen(!open)}>
  <span role="button" tabIndex={0}>Writing ▾</span>
  {open && (
    <div>
      <a href="/blog">Writing</a>
      <a href="/tasks">Tasks</a>
    </div>
  )}
</div>`,
      why: 'Tab 能找到这个 `span`，但按 Enter 无法展开。用户也无法用 Esc 关闭，读屏软件得不到菜单状态。',
      right: `<ModuleSwitcher
  label="Writing"
  current={current}
  links={links}
  onOpenChange={setOpen}
/>`,
      note: '根据当前路由设置 `current`，让每个链接都有可用的地址。同页有多组导航时，分别设置 `label` 和 `menuLabel`。',
    },
    usage: `import { ModuleSwitcher } from '@alucpro/ming-ui-react'

const links = [
  { id: 'writing', label: 'Writing', href: '/blog' },
  { id: 'tasks', label: 'Tasks', href: '/tasks' },
]

export function HeaderModules() {
  return (
    <ModuleSwitcher
      label="Writing"
      current="writing"
      links={links}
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
    purpose: '把目录、阅读笔记或补充说明折叠起来，需要时再展开。',
    intro: '静态内容只需 `<details>` 和 `<summary>`。试试示例中的 Contents 和 Reading notes，一个默认展开，一个默认收起。',
    structure: [
      {
        element: '<details>',
        attrs: 'class="ming-disclosure" open?',
        description: '添加 `open` 属性可让内容一开始就显示。',
      },
      {
        element: '<summary>',
        attrs: '说明区域的文字',
        description: '把开关文字放在第一个 `<summary>` 中。链接和其他按钮放在下方的内容区。',
      },
      {
        element: '内容',
        attrs: 'p / ol / 链接 / 工具条',
        description: '展开后可见。需要远程数据时，由页面处理加载、缓存和重试。',
      },
    ],
    defaults: [
      '省略 `open` 时内容收起。要默认收起，请移除属性，写成 `open="false"` 仍会展开。',
      '浏览器处理开合。需要响应变化时，监听 `toggle` 事件并读取 `details.open`。',
      '要延迟加载，等首次展开再请求内容。仅收起面板不会阻止其中的图片等资源加载。',
    ],
    states: [
      { name: 'collapsed', description: '只显示标题，按 Tab 会跳过折叠内容里的链接和按钮。' },
      { name: 'expanded', description: '内容显示出来，里面的链接和按钮可以按 Tab 访问。' },
      { name: 'focus-visible', description: '标题外侧显示 2px 的焦点框，距离 3px。' },
      { name: 'loading / error（应用层）', description: '在面板内说明加载进度。失败时提供重试入口，保留已经读到的内容。' },
    ],
    keyboard: [
      '用 Tab 或 Shift+Tab 移到标题。',
      '按 Enter 或空格切换开合，焦点留在标题上。',
      '展开后，按 Tab 沿页面顺序访问里面的链接和按钮。收起后会跳过它们。',
    ],
    a11y: [
      '浏览器会向读屏软件报告展开状态，无需再维护 `aria-expanded`。',
      '用要展开的内容给标题命名，例如“阅读笔记”。',
      '若笔记加载失败，直接说明“无法加载阅读笔记”，并告诉读者如何重试。',
    ],
    counterexample: {
      title: '给 div 绑定点击事件来切换内容',
      wrong: `<div class="ming-disclosure" onclick="this.classList.toggle('open')">
  <div class="summary">Reading notes</div>
  <div class="body">…</div>
</div>`,
      why: '这个标题无法用 Tab 聚焦，也没有向读屏软件报告展开状态。只切换样式类还需要自行处理内容的可见性和焦点。',
      right: `<details class="ming-disclosure">
  <summary>Reading notes</summary>
  <p>Loading starts when the application expands this section.</p>
</details>`,
      note: '换成原生折叠面板就能用键盘开合。需要在展开后请求数据时，再为 `toggle` 事件编写处理函数。',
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
    purpose: '在弹窗里查看详情或确认操作。关闭后，焦点回到打开它的控件。',
    intro: '点 Discard draft… 试试。弹窗打开时，Keep editing 先获得焦点，直接按 Enter 会保留草稿。',
    props: [
      { name: 'title', type: 'ReactNode', defaultValue: '—', required: true, description: '弹窗标题，也用来给弹窗命名。标题只含图标等非文字内容时，另传 `aria-label`。' },
      { name: 'open', type: 'boolean', defaultValue: '—', required: true, description: '设为 `true` 打开模态弹窗，设为 `false` 关闭。' },
      { name: 'onClose', type: '() => void', defaultValue: '—', required: true, description: '按 Esc、点击 Close 或通过原生表单关闭时调用一次。在回调里将 `open` 设为 `false`。' },
      { name: 'actions', type: 'ReactNode', defaultValue: '—', description: '正文下方的操作按钮。取消放在前面，删除等有风险的操作放在后面。' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: '弹窗正文，可以包含表单和操作说明。' },
      { name: 'initialFocus', type: 'RefObject<HTMLElement | null>', defaultValue: '—', description: '打开时先聚焦的控件。确认删除时建议指向取消按钮。' },
      { name: 'returnFocus', type: 'RefObject<HTMLElement | null>', defaultValue: '—', description: '原来的控件消失或不可用时恢复焦点的位置。比如删除一行后，可指向带 `tabIndex={-1}` 的列表标题。' },
      { name: 'className', type: 'string', defaultValue: '—', description: '附加在 `<dialog>` 上的样式类。查看历史等较长内容时可用 `ming-dialog--wide`，宽度为 `min(730px, 94vw)`。' },
    ],
    defaults: [
      '组件调用原生 `showModal()` 打开弹窗，暂时禁止与背景交互。默认宽度为 `min(420px, 92vw)`，内边距为 26px。',
      '标题和 Close 按钮在顶部，接着是正文和操作区。',
      '依次尝试聚焦 `initialFocus` 指向的控件、标有 `autoFocus` 的控件、第一个可聚焦元素和弹窗本身。',
      '用户关闭时调用一次 `onClose`。页面直接将 `open` 改为 `false` 时，不会再调用它。',
      '关闭时优先回到打开前获得焦点的控件。如果该控件不可用，再尝试 `returnFocus`。',
      '未设置初始焦点时，通常是 Close 按钮先获得焦点。',
    ],
    states: [
      { name: 'closed', description: '弹窗不可见，页面上的其他控件可以照常使用。' },
      { name: 'open（detail / confirm）', description: '焦点进入弹窗，按 Tab 只能访问弹窗里的控件。' },
      { name: 'danger confirmation', description: '用 `initialFocus` 指向“取消”后，用户需要主动移到确认按钮才能执行危险操作。' },
      { name: 'busy action', description: '保存或删除期间，由页面给按钮设置 `busy` 或 `disabled`，防止重复提交。' },
      { name: 'closing via Esc / close button', description: '按 Esc 或点 Close 会调用一次 `onClose`，随后恢复焦点。' },
      { name: 'trigger removed', description: '如果原来的按钮随列表行一起删除，改用 `returnFocus`。两个位置都不可用时，组件不会强行移动焦点。' },
    ],
    keyboard: [
      '按 Tab 在 Close、正文控件和底部按钮之间循环。按 Shift+Tab 反向移动。',
      '按 Enter 或空格激活当前按钮。',
      '按 Esc 关闭弹窗，焦点回到原来的控件或指定的备用位置。',
    ],
    a11y: [
      '标题要能单独说明操作。用“放弃草稿？”代替“请确认”。右上角的关闭按钮名为 Close。',
      '在正文中说明会失去哪些内容，再用“放弃草稿”等具体文字标注确认按钮。',
      '如果操作改变了页面内容，关闭后可以用 `Notice` 报告结果。',
    ],
    counterexample: {
      title: '只放“放弃草稿”按钮，遗漏 onClose',
      wrong: `<Dialog open={open} title="Discard draft?" actions={
  <Button variant="danger">Discard draft</Button>
} />`,
      why: '这里漏掉了必填的 `onClose`，页面无法同步关闭状态。底部也缺少保留草稿的选项。',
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
      note: '把弹窗放在主题容器内。用 `initialFocus` 指向 Keep editing，再为放弃草稿的操作单独绑定处理函数。',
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
    purpose: '给文章设置中英文排版。正文、标题、列表和引用可以共用一套样式。',
    intro: '在正文容器上标明 `lang`。预览和发布时都用 `.ming-prose`，便于核对换行和段落间距。',
    structure: [
      {
        element: '<article>',
        attrs: 'class="ming-prose" lang="en" | lang="zh-CN"',
        description: '用 `.ming-prose` 包住文章内容，导航和工具栏放在外面。按正文语言选择 `lang="zh-CN"` 或 `lang="en"`。',
      },
      {
        element: '<h2> / <h3>',
        attrs: 'id（需要目录链接时）',
        description: '二级和三级标题会按语言选用字号。若页面有目录，给目标标题加上唯一的 `id`。',
      },
      {
        element: '<p> / <ul> / <ol> / <blockquote>',
        attrs: '标准语义标签',
        description: '用段落、列表和引用标记文章结构。主题会处理各段间距。',
      },
      {
        element: '<strong> / <em> / <span lang="en">',
        attrs: '语义强调与语言切换',
        description: '用 `<strong>` 标记重点。切换语言时给对应片段添加 `lang`，方便读屏软件选择读音。',
      },
      {
        element: '<a>',
        attrs: 'class="ming-link" href="…"',
        description: '正文链接带下划线。用 `href` 指向文章地址或同页锚点。',
      },
      {
        element: '<code>',
        attrs: '行内代码',
        description: '行内代码使用等宽字体和浅色背景。要保留整段代码的缩进，请用 `CodeBlock`。',
      },
      {
        element: '<table>',
        attrs: '可选 class="ming-table"',
        description: '正文里的宽表格可以独立横向滚动。需要数字对齐时，参考 `DataTable`。',
      },
    ],
    defaults: [
      '英文正文为 16px，行高 1.45。中文正文为 18px，行高 1.82。视口宽度不超过 660px 时，正文字号各减 1px。',
      '一至三级英文标题依次为 28、21、17px，字重 500，行高 1.3。中文为 30、23、19px，字重 300，行高 1.4。窄屏保留标题字号。',
      '正文默认占满容器。可以在页面上限制阅读宽度，例如给外层设置 `max-width: 76ch`。',
      '主题只指定字体顺序，不附带字体文件。若没有安装首选字体，浏览器会继续尝试后面的字体。',
    ],
    states: [
      { name: 'en', description: '英文正文使用等宽字体。`<strong>` 的字重为 500。' },
      { name: 'zh', description: '中文正文使用更大的字号和行高，段落中的 `<strong>` 带点状下划线。' },
      { name: 'mixed', description: '中文段落里可以给英文词组加 `<span lang="en">`。这会标明读音，普通行内文字仍沿用段落字号。' },
      { name: 'long words', description: '长单词和行内代码会在正文内换行，整块代码和宽表格可单独滚动。' },
    ],
    keyboard: [
      '正文容器本身不接收焦点。按 Tab 找到链接，按 Enter 打开。',
      '页面需要自行生成目录和章节 ID。跳到目标段落时，左侧会出现标记线。',
    ],
    a11y: [
      '文章按主要语言标注 `lang`。只有语言变化的片段才需要再标注。',
      '标题按层级排列。页面已有 `h1` 时，正文从 `h2` 开始，子章节用 `h3`。',
      '使用 `<strong>` 表达重点，让强调的含义在移除样式后仍保留。',
    ],
    counterexample: {
      title: '给 div 设置大字号来代替标题',
      wrong: `<article class="ming-prose">
  <div style="font-size: 24px; font-weight: 700">雨后的山脊</div>
  <p style="line-height: 1.4">走出树林，山脊在云后露出来。</p>
</article>`,
      why: '读屏软件按标题浏览时会跳过这个章节。手写的段落行高也会覆盖中文正文的默认值。',
      right: `<article class="ming-prose" lang="zh-CN">
  <h2>雨后的山脊</h2>
  <p>走出树林，<strong>山脊</strong>在云后露出来。</p>
</article>`,
      note: '用 `<h2>` 标记章节，再给文章设置语言。切到窄屏时，正文会自动采用较小的字号。',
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
    purpose: '显示保留缩进和换行的代码。长行只在代码块内横向滚动。',
    intro: '试着缩窄窗口，查看示例中的长字符串。只需展示代码时，可以像第二段示例那样省略工具栏。',
    structure: [
      {
        element: '工具栏（可选）',
        attrs: '.ming-code-toolbar > span + button.ming-code-copy',
        description: '把语言名称和 Copy 按钮放在 `<pre>` 紧邻的上方。页面负责给 `.ming-code-copy` 绑定复制操作。',
      },
      {
        element: '<pre>',
        attrs: 'class="ming-code" tabindex="0" aria-label="…"',
        description: '需要用键盘横向滚动时，加上 `tabindex="0"`，并用 `aria-label` 说明代码用途。',
      },
      {
        element: '<code>',
        attrs: '放在 pre 内',
        description: '用文本方式插入代码。显示 HTML 示例时转义标签，避免浏览器把它们解析成页面元素。',
      },
    ],
    defaults: [
      '长行保持原样，超出可见宽度时可以在代码块内左右滚动。',
      '工具栏可选。只有 `<pre>` 和 `<code>` 也能展示代码。',
      '样式本身不会访问剪贴板。添加复制按钮时，同时提供点击处理和结果提示。',
      '`<pre>` 保留空格和换行，`<code>` 标明这是代码。',
    ],
    states: [
      { name: 'long line', description: '长行超出时，横向滚动代码块即可查看行尾，正文位置不动。' },
      { name: 'focus-visible', description: '可聚焦的代码块显示 2px 焦点框。' },
      { name: 'copy success', description: '示例把按钮文字暂时改为 Copied，同时用状态消息报告成功。' },
      { name: 'copy rejected', description: '保留可选择的原文，提示用户手动复制。' },
      { name: 'static', description: '省略 Copy 按钮后，读者仍能选择并复制代码。' },
    ],
    keyboard: [
      '按 Tab 聚焦带 `tabindex="0"` 的代码块，再按左右方向键查看长行。',
      '如果有 Copy 按钮，按 Tab 会先到按钮。按 Enter 或空格复制代码。',
      '再次按 Tab，焦点移到下一个可操作的元素。',
    ],
    a11y: [
      '复制按钮的文字就是它的名称。若只显示图标，请加 `aria-label`。',
      '页面上有多段代码时，给每个滚动区域标明用途，例如“安装命令”和“启动命令”。',
      '复制失败时，提示“无法访问剪贴板，请选中代码手动复制”。',
    ],
    counterexample: {
      title: '用 div 包裹多行代码',
      wrong: `<div><code>const mode = 'reading'
const lines = 120;</code></div>`,
      why: '`div` 缺少预格式化文本的语义。若样式没有加载，浏览器会把连续空格和换行折叠起来。',
      right: `<div class="ming-code-toolbar">
  <span>TypeScript</span>
  <button type="button" class="ming-code-copy">Copy</button>
</div>
<pre class="ming-code" tabindex="0" aria-label="TypeScript example"><code>const mode = 'reading'
const lines = 120</code></pre>`,
      note: '改用 `<pre><code>` 保留原始格式。展示 Copy 按钮前，请确保页面已提供复制功能。',
    },
    usage: `<pre class="ming-code" tabindex="0" aria-label="TypeScript example"><code>const mode = 'reading'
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
    purpose: '用表格比较多列数据。数值列右对齐，便于比较同一指标的大小。',
    intro: '试着缩窄窗口，再左右滚动示例表格查看 Context 列。页面其他部分会留在原处。',
    structure: [
      {
        element: '<table>',
        attrs: 'class="ming-table" tabindex="0" aria-label="…"',
        description: '表格本身可以滚动。需要键盘横向滚动时加上 `tabindex="0"`，无需再套滚动容器。',
      },
      {
        element: '<caption>',
        attrs: '表格标题',
        description: '说明表格比较的内容和单位，例如“请求耗时（毫秒）”。没有标题时，用 `aria-label` 给表格命名。',
      },
      {
        element: '<thead> <tr> <th>',
        attrs: 'scope="col"',
        description: '用 `<th scope="col">` 标明列名，例如 Median。',
      },
      {
        element: '<tbody> <tr> <th>',
        attrs: 'scope="row"',
        description: '首列是每一行的名称时，用 `<th scope="row">` 标明，例如 Search。',
      },
      {
        element: '<td>',
        attrs: 'class="num" 或 data-align="right" / align="right"',
        description: '数字右对齐，并在字体支持时使用等宽数字。缺失值可以用 “—” 表示，和零区分。',
      },
    ],
    defaults: [
      '表格最宽与容器等宽。内容放不下时，在表格内横向滚动。',
      '需要为表格提供名称并标明行列标题。样式不会自动推断表头。',
      '给数值列的表头和单元格加 `class="num"`。已有的 `data-align="right"` 和 `align="right"` 也会生效。',
      '普通单元格不接收焦点。单元格内的链接和按钮保留各自的按键操作。',
    ],
    states: [
      { name: 'default', description: '细线分隔单元格，表头加粗。带 `.num` 的数字靠右显示。' },
      { name: 'narrow / scroll', description: '窄屏下横向滚动表格，可以查看剩余的列。' },
      { name: 'long cell', description: '可断行的文字会在单元格内换行。长编号等连续内容可以随表格一起横向滚动。' },
      { name: 'empty / loading', description: '查询成功但没有记录时，可以显示 `EmptyState`。仍在加载或加载失败时，先说明当前进度或错误。' },
    ],
    keyboard: [
      '按 Tab 会跳过普通单元格，无需逐个经过每个数字。',
      '宽表格加上 `tabindex="0"` 后，按 Tab 聚焦，再按左右方向键滚动。',
      '表格中有链接时，按 Tab 移到链接，按 Enter 打开。',
    ],
    a11y: [
      '标题说明整张表格的用途。行列标题用 `<th>` 和 `scope` 标明，便于读屏软件为每个值读出上下文。',
      '在标题或列名里写出计量单位。如果各行单位不同，就在数值旁标注，例如 120 ms。',
      '只有在需要滚动时，才给表格增加键盘焦点。',
    ],
    counterexample: {
      title: '用普通单元格写表头',
      wrong: `<table class="ming-table">
  <tr><td>Model</td><td>Median</td><td>P95</td></tr>
  <tr><td>Study Mono</td><td>120</td><td>240</td></tr>
</table>`,
      why: '读屏软件很难把 120 与 Median 这一列对应起来。缺少表格名称时，读者也不知道 120 指的是哪项指标。',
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
      note: '用标题交代单位，用 `scope` 标明行列标题，再给数值列加上 `.num` 方便比较。',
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

import { COMPONENT_DOCS_EN } from './components.en'

export const COMPONENT_SLUGS = COMPONENT_DOCS.map((doc) => doc.slug)
export const COMPONENT_NAMES = COMPONENT_DOCS.map((doc) => doc.name)

export function getComponentDoc(slug: string): ComponentDoc | undefined {
  return COMPONENT_DOCS.find((doc) => doc.slug === slug)
}

export function localizeComponentDoc(doc: ComponentDoc, locale: 'zh-CN' | 'en'): ComponentDoc {
  if (locale !== 'en') return doc
  const overlay = COMPONENT_DOCS_EN[doc.slug]
  if (!overlay) return doc
  return { ...doc, ...overlay }
}
