import type { ComponentDoc } from './components'

export type ComponentDocOverlay = Partial<
  Pick<
    ComponentDoc,
    | 'purpose'
    | 'intro'
    | 'props'
    | 'structure'
    | 'defaults'
    | 'states'
    | 'keyboard'
    | 'a11y'
    | 'counterexample'
    | 'usage'
  >
>

export const COMPONENT_DOCS_EN: Record<string, ComponentDocOverlay> = {
  link: {
    purpose: 'Turn post titles or inline text into real links readers can copy or open in a new tab.',
    intro: 'Point links at a specific page or section. Use `Button` for actions like Save or Delete.',
    structure: [
      {
        element: '<a>',
        attrs: 'class="ming-link" href="…"',
        description: 'Put the URL or anchor in `href` so the browser handles navigation natively.',
      },
      {
        element: 'Link text',
        attrs: 'Descriptive text',
        description: 'The text should make sense out of context. Write "Browse components" instead of "Click here".',
      },
      {
        element: 'External hint',
        attrs: 'target="_blank" rel="noopener noreferrer"',
        description: 'When opening a new tab, say so in text or `aria-label` in addition to the ↗ arrow.',
      },
    ],
    defaults: [
      'Links keep native `<a>` behavior—right-click to copy the address or open in a new tab.',
      'The theme only styles appearance; navigation and downloads follow HTML attributes.',
      'Stay in the current tab by default. Add `target="_blank"` and `rel="noopener noreferrer"` for external sites when needed.',
    ],
    states: [
      { name: 'default', description: 'Inherits surrounding text color with a 1px solid underline.' },
      { name: 'hover / focus-visible', description: 'Switches to the accent color with a 2px underline.' },
      { name: 'focus (keyboard)', description: '2px outline offset 3px from the text. Check scroll-container edges so it is not clipped.' },
      { name: 'visited', description: 'Keeps the same color after visiting.' },
      { name: 'unavailable', description: '`<a>` has no `disabled` attribute. Render plain text or hide the item when the target is unavailable.' },
    ],
    keyboard: [
      'Tab moves forward and Shift+Tab moves back.',
      'Enter opens the link and honors the user’s tab preferences.',
      'Space scrolls the page instead of activating links.',
    ],
    a11y: [
      'Screen readers announce the link text. Mark decorative icons with `aria-hidden="true"`.',
      'When using `aria-label`, include the visible text—e.g. "Release notes (opens in a new tab)".',
      'Passing `href` to `ListRow` turns only the title into a link. Never nest buttons or links inside a link.',
    ],
    counterexample: {
      title: 'Click handler on a span',
      wrong: `<span class="ming-link" onclick="location.href='/blog/'">Read the blog</span>`,
      why: 'Tab skips a `span`, and readers cannot copy the URL or open it in a new tab.',
      right: `<a class="ming-link" href="/blog/">Read the blog</a>`,
      note: 'Attach extra handlers to the `<a>` element and keep `href` so native behavior stays intact.',
    },
  },
  button: {
    purpose: 'Trigger actions like saving a draft, previewing, or submitting a form. Use Link for URLs.',
    intro: 'Click Publish in the example, then try clicking it again. It stays locked until you click Finish publishing.',
    props: [
      { name: 'children', type: 'ReactNode', defaultValue: '—', required: true, description: 'Name the action and object, such as "Save draft".' },
      { name: 'variant', type: "'plain' | 'primary' | 'danger'", defaultValue: "'plain'", description: '`plain` for secondary actions, `primary` for the main one, `danger` for hard-to-undo actions like Delete.' },
      { name: 'busy', type: 'boolean', defaultValue: 'false', description: 'Set `true` while a request runs to disable the button and mark `aria-busy`.' },
      { name: 'busyLabel', type: 'ReactNode', defaultValue: 'children if omitted', description: 'Text shown while busy, such as "Publishing…". Defaults to the existing label.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables clicks and keyboard activation.' },
      { name: 'type', type: "'button' | 'submit' | 'reset'", defaultValue: "'button'", description: 'Native button type. Pass `type="submit"` explicitly to submit a form.' },
      { name: 'onClick', type: '(event: MouseEvent<HTMLButtonElement>) => void', defaultValue: '—', description: 'Called on click or keyboard activation. Suppressed while busy or disabled.' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Extra class names. Keep the keyboard focus ring intact.' },
      { name: 'ref', type: 'Ref<HTMLButtonElement>', defaultValue: '—', description: 'Forwarded to the native button—handy for `Dialog` `initialFocus` or `returnFocus`.' },
    ],
    defaults: [
      'Defaults to `plain`. Most action groups need only one `primary` button.',
      '`type` defaults to `button` so it will not accidentally submit enclosing forms.',
      '`busy` defaults to `false`. Your page sets it `true` during a request and clears it on both success and failure.',
      '`disabled` defaults to `false`. Even after a request finishes, it stays inactive while `disabled` is `true`.',
    ],
    states: [
      { name: 'default / hover', description: '`plain` is underlined text, `primary` is solid dark with light text, `danger` uses the warning color.' },
      { name: 'focus-visible', description: 'Shows a 2px focus outline 3px outside the button.' },
      { name: 'busy', description: 'Sets `aria-busy="true"` and shows `busyLabel` or `children`. Repeated clicks will not double-submit.' },
      { name: 'disabled', description: 'No hover effect and skipped by Tab.' },
      { name: 'danger', description: 'Visual only. Pair destructive actions with a `Dialog` that focuses Cancel first.' },
    ],
    keyboard: [
      'Tab / Shift+Tab to move focus; Enter or Space fires the action once.',
      'Skipped by Tab when busy or disabled; calling `click()` also suppresses `onClick`.',
      'For icon-only buttons, add an `aria-label`.',
    ],
    a11y: [
      'Renders a native `<button>` so browsers handle keys, focus, and form submission.',
      'Describe what is happening with `busyLabel`, and report completion with a `Notice`.',
      'Be specific on destructive confirmations—write "Delete draft" instead of "OK".',
    ],
    counterexample: {
      title: 'Clickable div for saving',
      wrong: `<div class="ming-button ming-button--primary" onclick="save()">Save draft</div>`,
      why: 'Keyboard users cannot reach a `div` with Tab or press Enter/Space to save.',
      right: `<Button variant="primary" busy={saving} busyLabel="Saving…" onClick={save}>
  Save draft
</Button>`,
      note: 'Use `onClick` for ordinary actions, or pass `type="submit"` to trigger a form’s `onSubmit`.',
    },
  },
  'search-field': {
    purpose: 'Filter lists by keyword. Clearing the field keeps focus right where it is so typing continues.',
    intro: '`value` holds the current query. During IME composition, wait for `onCompositionChange(false)` before sending remote queries.',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: 'Passed as `aria-label`. Add a `<label>` linked via `id` when you want a visible label.' },
      { name: 'value', type: 'string', defaultValue: '—', required: true, description: 'Current query string owned by the page.' },
      { name: 'onValueChange', type: '(value: string) => void', defaultValue: '—', required: true, description: 'Fires on every input change, including an empty string when cleared.' },
      { name: 'onClear', type: '() => void', defaultValue: '—', description: 'Fires once when the user clears non-empty text. Skipped during composition or controlled resets.' },
      { name: 'onCompositionChange', type: '(composing: boolean) => void', defaultValue: '—', description: 'Receives `true` when IME composition starts and `false` when it commits.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Makes the field read-only and skips it in Tab order.' },
      { name: 'placeholder', type: 'string', defaultValue: '—', description: 'Hint shown while empty, e.g. "Title or keyword". Still requires `label`.' },
      { name: 'name', type: 'string', defaultValue: '—', description: 'Native `name` attribute for forms.' },
      { name: 'id', type: 'string', defaultValue: '—', description: 'Native input ID. Omitted by default.' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to `input.ming-search`.' },
      { name: 'ref', type: 'Ref<HTMLInputElement>', defaultValue: '—', description: 'Forwarded to the native input so an external Clear button can return focus.' },
    ],
    defaults: [
      'Controlled via `value` and `onValueChange`.',
      'Renders a native `<input type="search">`; the browser decides whether to show its built-in clear button.',
      'Clearing emits `onValueChange("")` first, then optional `onClear()`.',
      'Still reports text changes during IME composition without firing `onClear` for temporary empty buffers.',
      'Editable by default; pass `disabled` to lock input.',
    ],
    states: [
      { name: 'empty', description: 'Shows `placeholder` when provided.' },
      { name: 'typing', description: 'Page updates `value` from `onValueChange` and filters or queries as needed.' },
      { name: 'composing (IME)', description: 'Pause remote requests after `onCompositionChange(true)` so uncommitted pinyin is not searched.' },
      { name: 'cleared by user', description: 'Clicking the native clear button or deleting the last character keeps focus in the input.' },
      { name: 'disabled', description: 'Existing text stays visible but cannot be edited.' },
      { name: 'controlled update', description: 'Click Clear from outside in the example: the field empties while the `onClear` count stays put.' },
    ],
    keyboard: [
      'Tab in and out like a standard text input.',
      'Select all and press Backspace/Delete to clear and keep typing.',
      'Leave Space and Enter to the IME while composing—do not submit mid-composition.',
      'Whether Esc clears the input depends on the browser and OS; no global shortcut is registered.',
    ],
    a11y: [
      'Tell users what fields are searched in `label`, e.g. "Search posts by title".',
      'Label any external Clear button clearly and restore focus to the input after clearing.',
      'Announce match counts with `<output>` or `role="status"` instead of re-reading the entire list.',
    ],
    counterexample: {
      title: 'Placeholder as the only label',
      wrong: `<input type="search" placeholder="Search posts" />`,
      why: 'Placeholders disappear once typing starts. Screen-reader and voice-control users need a persistent accessible name.',
      right: `<SearchField
  label="Search posts"
  value={query}
  placeholder="Title or keyword"
  onValueChange={setQuery}
  onCompositionChange={setComposing}
/>`,
      note: '`onValueChange` already updates the query; add `onClear` only if you need to track user-initiated clears.',
    },
  },
  select: {
    purpose: 'Pick one value from a fixed list such as a year or topic.',
    intro: 'Choose All years to remove the limit, or Undated to view posts without a date.',
    structure: [
      { element: '<select>', attrs: 'class="ming-select" aria-label="Topic" name="topic"', description: 'Pair native `<select>` with a visible label, or `aria-label` when space is tight.' },
      { element: '<label for="…"> + <select id="…">', attrs: 'for / id', description: 'Linking `for` and `id` lets clicking the label focus the control.' },
      { element: '<option value="">', attrs: 'All topics / All years', description: 'An empty value means no filter—skip that condition in your filter logic.' },
      { element: '<option value="undated">', attrs: 'Undated', description: 'Give undated posts a distinct value so it combines cleanly with topic filters.' },
      { element: 'name / disabled', attrs: 'native attributes', description: '`name` identifies the form field; `disabled` prevents edits and skips Tab order.' },
    ],
    defaults: [
      'Mobile devices get their native system picker. Menu styling and keys follow the browser.',
      'Selects the first enabled option unless the page sets an initial value.',
      'Refilter on `change` while keeping other active filters.',
      'Use `SearchField` alongside it when users need free-text search.',
    ],
    states: [
      { name: 'default', description: 'Shows the current option inside a 1px border.' },
      { name: 'focus-visible', description: '2px outline offset 3px from the edge.' },
      { name: 'hover', description: 'Hovering does not change the selection.' },
      { name: 'disabled', description: 'Cannot open and is skipped by Tab.' },
      { name: 'changed', description: 'Refilter immediately and show `EmptyState` when nothing matches.' },
    ],
    keyboard: [
      'Tab / Shift+Tab to enter and leave.',
      'Desktop browsers open with Space or Alt+↓, navigate with arrows, confirm with Enter, and cancel with Esc.',
      'Type-ahead jumps to matching options natively.',
    ],
    a11y: [
      'Label the control "Year"—once 2026 is selected, "All years" is no longer visible.',
      'Use readable labels instead of internal IDs.',
      'Native `<select>` already provides focus and keyboard semantics that a `div` with `role="listbox"` lacks.',
    ],
    counterexample: {
      title: 'Sharing an empty value for All and Undated',
      wrong: `<select class="ming-select">
  <option value="">All topics</option>
  <option value="">Undated</option>
</select>`,
      why: 'Picking Undated still yields an empty string, so all years remain visible—and the control has no label.',
      right: `<label for="post-year">Year</label>
<select id="post-year" name="year" class="ming-select">
  <option value="">All years</option>
  <option value="2026">2026</option>
  <option value="undated">Undated</option>
</select>`,
      note: 'Label the select and give each distinct filter option its own value.',
    },
  },
  'filter-group': {
    purpose: 'A row of buttons to switch between filters such as Posts, Private, and Trash.',
    intro: 'Use `FilterGroup` when every choice fits visibly. Switch to `Select` when there are too many options.',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: 'Accessible name for the group, e.g. "Filter by post status".' },
      { name: 'items', type: '{ value: string; label?: ReactNode; disabled?: boolean }[]', defaultValue: '—', required: true, description: 'Each `value` must be unique. Falls back to `value` when `label` is omitted; set `item.disabled` per button.' },
      { name: 'value', type: 'string', defaultValue: '—', required: true, description: 'Selected value owned by the page.' },
      { name: 'onChange', type: '(value: string) => void', defaultValue: '—', required: true, description: 'Fires with the clicked value, including clicks on the active item.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables every button and removes them from Tab order.' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to the group container.' },
      { name: 'id', type: 'string', defaultValue: '—', description: 'Optional ID forwarded to `role="group"`.' },
    ],
    defaults: [
      'Only the matching button sets `aria-pressed="true"`.',
      'Buttons use `type="button"` so switching filters inside a form will not submit it.',
      'Keeps the search query by default; clear it inside `onChange` if desired.',
      'Users step through buttons with Tab rather than arrow keys.',
    ],
    states: [
      { name: 'selected', description: 'Darker text with a more offset underline and `aria-pressed="true"`.' },
      { name: 'unselected', description: 'Muted text with `aria-pressed="false"`.' },
      { name: 'hover', description: 'Accent color without changing selection.' },
      { name: 'focus-visible', description: '2px outline offset 3px outside the button.' },
      { name: 'disabled', description: 'Native disabled buttons, skipped by Tab.' },
      { name: 'same-item click', description: 'Still invokes `onChange`. Compare `next !== current` if you want to skip work.' },
    ],
    keyboard: [
      'Tab / Shift+Tab across enabled buttons.',
      'Space or Enter activates the focused filter and keeps focus there.',
      'Arrow keys keep scrolling the page normally.',
    ],
    a11y: [
      'Uses `role="group"` with `aria-label`; each button exposes `aria-pressed`.',
      'Name buttons after what they filter ("Private", "Trash").',
      'Give separate labels when a page has more than one filter group.',
    ],
    counterexample: {
      title: 'Giving filter buttons tab roles',
      wrong: `<div role="tablist" aria-label="Post groups">
  <button role="tab" aria-selected="true">Posts</button>
  <button role="tab" aria-selected="false">Private</button>
</div>`,
      why: 'Tabs imply separate panels and arrow-key navigation. These buttons filter one shared list.',
      right: `<FilterGroup
  label="Post groups"
  items={groups}
  value={group}
  onChange={(next) => {
    if (next !== group) setQuery('')
    setGroup(next)
  }}
/>`,
      note: 'This clears the query only when switching groups; clicking the current group leaves input untouched.',
    },
  },
  toolbar: {
    purpose: 'Group filters and common actions together. When space runs out, items wrap in source order.',
    intro: 'Check Sticky toolbar in the example and scroll the container below to see it stay pinned.',
    props: [
      { name: 'leading', type: 'ReactNode', defaultValue: '—', description: 'Placed before actions—usually `FilterGroup` or `SearchField`.' },
      { name: 'actions', type: 'ReactNode', defaultValue: '—', description: 'Preview, New, or Export buttons. Highlight at most one primary action.' },
      { name: 'sticky', type: 'boolean', defaultValue: 'false', description: 'Pins the toolbar to the top of its scroll container.' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to the root container.' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: 'Rendered after `leading` and `actions`.' },
    ],
    defaults: [
      'Renders and wraps in `leading`, `actions`, `children` order.',
      'Scrolls with the page by default. `sticky` sets `position: sticky`, `top: 0`, and `z-index: 10`.',
      'Preserves each inner control’s native keyboard behavior.',
    ],
    states: [
      { name: 'default', description: 'Single row with at least 12px between controls.' },
      { name: 'wrapped', description: 'Wraps cleanly on narrow widths while keeping actions after filters.' },
      { name: 'sticky', description: 'Wrapped toolbars grow taller—leave enough scroll padding so focused items stay visible.' },
      { name: 'disabled / busy', description: 'Disable individual controls when pausing actions.' },
    ],
    keyboard: [
      'Tab visits filters first, then actions. The container itself is not focusable.',
      'Arrow keys belong to the focused control (e.g. a `<select>`).',
      'Recheck Tab order and sticky clearance after narrowing the viewport.',
    ],
    a11y: [
      'Plain layout container—only add `role="toolbar"` if you implement roving arrow-key navigation.',
      'Label every inner control clearly.',
    ],
    counterexample: {
      title: 'Reversing visual order with CSS',
      wrong: `<div class="ming-toolbar" style="display:flex; flex-direction:row-reverse">
  <button class="ming-button ming-button--primary">+ New post</button>
  <div role="group" aria-label="Post groups">…</div>
</div>`,
      why: 'The button sits first visually, yet Tab still hits filters first and jumps awkwardly when wrapped.',
      right: `<Toolbar
  leading={<FilterGroup label="Post groups" items={groups} value={group} onChange={setGroup} />}
  actions={<Button variant="primary" onClick={createPost}>+ New post</Button>}
/>`,
      note: 'Keep DOM order aligned with reading order; use `justify-content` to align actions right.',
    },
  },
  'list-row': {
    purpose: 'Display an article link, a clickable task row, or a static read-only entry.',
    intro: 'Pass `href` to link only the title, `onActivate` to make the whole row a button, or neither for a static row.',
    props: [
      { name: 'title', type: 'ReactNode', defaultValue: '—', required: true, description: 'Row title and primary accessible name.' },
      { name: 'meta', type: 'ReactNode', defaultValue: '—', description: 'Date or timestamp such as `2026-11-02` or `10:24`.' },
      { name: 'trailing', type: 'ReactNode', defaultValue: '—', description: 'Short status text like `Published`, `Failed`, or `Queued`. Never place buttons or links here.' },
      { name: 'href', type: 'string', defaultValue: '—', description: 'Title link URL. Mutually exclusive with `onActivate`.' },
      { name: 'onActivate', type: '() => void', defaultValue: '—', description: 'Row click/key callback. Mutually exclusive with `href`.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables action rows only; ignored for link rows.' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Added to the `<li>`—useful for highlighting the selected row.' },
      { name: 'lang', type: 'string', defaultValue: '—', description: 'Language for the title (`zh-CN` or `en`) so fonts and pronunciation match.' },
      { name: 'target', type: 'string', defaultValue: '—', description: 'Link target; tell readers when opening a new tab.' },
      { name: 'rel', type: 'string', defaultValue: '—', description: 'Link `rel`, e.g. `noopener noreferrer` for external tabs.' },
    ],
    defaults: [
      'Static with no click behavior when both `href` and `onActivate` are omitted.',
      'Link rows wrap only the title in `<a>`; meta and trailing stay plain text.',
      'Action rows wrap contents in a `<button type="button">`.',
      'Keep trailing for status text and put extra actions outside the row.',
    ],
    states: [
      { name: 'link row', description: 'Title turns accent with a thicker underline on hover or focus; right-click copies URL.' },
      { name: 'action row', description: 'Whole row highlights on hover and activates from anywhere inside.' },
      { name: 'selected', description: 'Page tracks selection, highlights with `className`, and states it in text.' },
      { name: 'disabled', description: 'Action rows ignore hover and drop out of Tab order.' },
      { name: 'long title', description: 'Wraps cleanly—verify meta and trailing remain visible on narrow screens.' },
    ],
    keyboard: [
      'Link rows focus the title; Enter navigates.',
      'Action rows fire once on Enter or Space; disabled rows are skipped.',
      'Static rows add no Tab stops.',
    ],
    a11y: [
      'Use `href` when users expect Copy link or Open in new tab.',
      'Action row names include title, meta, and trailing—put distinguishing words in the title.',
      'Preserves `<li>` list semantics.',
    ],
    counterexample: {
      title: 'Nesting a Delete button inside a clickable row',
      wrong: `<div onClick={openPost}>
  <a href="/blog/quiet-reading-list">Designing a quiet reading list</a>
  <button onClick={remove}>Delete</button>
</div>`,
      why: 'Clicking Delete can also open the post, and keyboard users cannot easily tell which action is focused.',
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
      note: 'Move Delete or Restore actions outside the row, such as into a toolbar for the selected item.',
    },
  },
  notice: {
    purpose: 'Show brief feedback after saving or explain what is still usable when a refresh fails.',
    intro: 'Use `status` for routine updates and `error` when something blocked an action and needs attention.',
    props: [
      { name: 'kind', type: "'status' | 'error'", defaultValue: "'status'", description: '`status` for normal updates; `error` for urgent announcements (`role="alert"`).' },
      { name: 'message', type: 'ReactNode', defaultValue: '—', required: true, description: 'State what happened—e.g. "Refresh failed. Showing results from 10:24."' },
      { name: 'action', type: 'string', defaultValue: '—', description: 'Button label such as "Retry" or "View logs". Requires `onAction`.' },
      { name: 'onAction', type: '() => void', defaultValue: '—', description: 'Called when clicking the action button. Pair with `disabled` while busy.' },
      { name: 'disabled', type: 'boolean', defaultValue: 'false', description: 'Disables the action button while keeping the message readable.' },
      { name: 'id', type: 'string', defaultValue: '—', description: 'Element ID so other controls can reference it via `aria-describedby`.' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: 'Extra details after the main message, such as the last checked time.' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to the root element.' },
    ],
    defaults: [
      'Uses `role="status"` by default and `role="alert"` when `kind="error"`.',
      'Renders the button only when both `action` and `onAction` are provided.',
      'Action button is enabled by default.',
      'The page decides when to update messages and how to retry.',
    ],
    states: [
      { name: 'status', description: 'Routine confirmation like "Draft saved".' },
      { name: 'error', description: 'States what failed and what data remains usable. Never auto-retries unknown writes.' },
      { name: 'with action', description: 'Action button works with both pointer and keyboard.' },
      { name: 'unpaired action', description: 'Passing `action` without `onAction` shows only the message.' },
      { name: 'disabled', description: 'Disable while retrying or offline; re-enable once back online with stale data still labeled.' },
      { name: 'long message', description: 'Wraps without crowding or clipping the action button.' },
    ],
    keyboard: [
      'The message itself is not focusable. Tab reaches the action button; Enter or Space runs it.',
      'If a successful retry hides the Retry button, return focus to the refresh trigger unless the user moved elsewhere.',
    ],
    a11y: [
      'Explain failure in words; if the cause is unknown, state only what is confirmed.',
      'The button text doubles as its accessible name.',
      'Avoid repeating identical errors on every background poll.',
    ],
    counterexample: {
      title: 'Reporting a failure as status without onAction',
      wrong: `<Notice kind="status" message="Refresh failed." action="Retry" />`,
      why: '`status` can be delayed until the screen reader is idle, and omitting `onAction` drops the Retry button.',
      right: `<Notice
  kind="error"
  message="Refresh failed. Showing results from 10:24."
  action="Retry"
  onAction={retry}
/>`,
      note: 'Keep the old list and query on failure, and update the timestamp only after a retry succeeds.',
    },
  },
  'empty-state': {
    purpose: 'Explain whether a list has no data yet or simply no matching results.',
    intro: 'Toggle between Empty library and No matches in the example to compare Create vs Clear search.',
    props: [
      { name: 'reason', type: "'empty' | 'filtered'", defaultValue: "'empty'", description: '`empty` for zero items total, `filtered` when filters hide everything. Written to `data-reason`.' },
      { name: 'message', type: 'ReactNode', defaultValue: '—', required: true, description: 'Say why the list is empty, e.g. "No posts match these filters."' },
      { name: 'action', type: 'ReactNode', defaultValue: '—', description: 'Optional button or link such as New post or Clear search.' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to the root element.' },
      { name: 'id', type: 'string', defaultValue: '—', description: 'Optional ID.' },
      { name: 'hidden', type: 'boolean', defaultValue: 'false', description: 'Hides the message while keeping the node mounted.' },
    ],
    defaults: [
      '`reason` defaults to `empty`, rendered inside `<p class="ming-empty">`.',
      'Shows only the message when `action` is omitted.',
      'Wait for requests to finish before deciding between rows and an empty state.',
    ],
    states: [
      { name: 'empty library', description: 'No records exist yet—offer a New post action when appropriate.' },
      { name: 'filtered', description: 'Records exist but none match—offer Clear search or Reset filters.' },
      { name: 'no action', description: 'A plain sentence is enough when no action is needed.' },
      { name: 'loading / error', description: 'Show progress while loading and `Notice` on failure.' },
    ],
    keyboard: [
      'Tab skips the message and lands straight on any action control.',
      'After clearing search, return focus to the search input so typing can continue.',
    ],
    a11y: [
      '`data-reason` does not replace words—make the distinction clear in `message`.',
      'Zero matches is a normal state; do not interrupt with `role="alert"`.',
      'Label the button after what it clears ("Clear search", "Reset filters").',
    ],
    counterexample: {
      title: 'Showing "No posts yet" while loading',
      wrong: `{loading ? (
  <EmptyState reason="empty" message="No posts yet." action={<Button>+ New post</Button>} />
) : (
  rows.map((row) => <ListRow key={row.id} {...row} />)
)}`,
      why: 'Readers think their library is empty and may try creating duplicates before data arrives.',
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
      note: 'Handle loading and errors first, then separate empty libraries from filtered misses.',
    },
  },
  'module-switcher': {
    purpose: 'Switch between workspace sections with a compact dropdown of navigation links.',
    intro: 'Open Writing, then click Writing again—the menu closes without reloading the page.',
    props: [
      { name: 'label', type: 'string', defaultValue: '—', required: true, description: 'Accessible button name. Include the current workspace, e.g. "Writing, switch workspace".' },
      { name: 'current', type: 'string', defaultValue: '—', required: true, description: 'ID of the active link displayed on the trigger button.' },
      { name: 'links', type: '{ id: string; label: ReactNode; href: string }[]', defaultValue: '—', required: true, description: 'Links shown in display order.' },
      { name: 'onOpenChange', type: '(open: boolean) => void', defaultValue: '—', description: 'Optional callback when opening (`true`) or closing (`false`).' },
      { name: 'menuLabel', type: 'string', defaultValue: "'Modules'", description: 'Accessible name for the nav region. Distinguish multiple switchers on the same page.' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Appended to the root container.' },
    ],
    defaults: [
      'Starts closed with `menuLabel` defaulting to "Modules".',
      'Shows the active item label, or `current` if no link matches.',
      'Clicking the active item closes the menu and returns focus to the trigger; other items navigate.',
      'Clicking outside or moving focus away closes the menu automatically.',
    ],
    states: [
      { name: 'closed', description: 'Nav stays mounted with `hidden`, skipped by Tab.' },
      { name: 'open', description: 'Links appear beneath the trigger with `aria-expanded="true"`.' },
      { name: 'current item click', description: 'Closes without discarding page state.' },
      { name: 'Esc', description: 'Closes and returns focus to the trigger.' },
      { name: 'outside click / focus out', description: 'Closes while letting focus stay where the user moved.' },
      { name: 'two instances', description: 'Each instance gets a unique ID; opening another closes the previous one.' },
    ],
    keyboard: [
      'Enter or Space toggles the menu.',
      'Tab steps through links; Enter navigates.',
      'Esc closes and restores focus to the trigger.',
    ],
    a11y: [
      'Uses `aria-expanded` and `aria-controls` on the trigger.',
      'Active link gets `aria-current="page"` in addition to the checkmark.',
      'Plain navigation links—do not add `role="menuitem"`.',
    ],
    counterexample: {
      title: 'Click handler on a wrapper div',
      wrong: `<div class="ming-modules" onClick={() => setOpen(!open)}>
  <span role="button" tabIndex={0}>Writing ▾</span>
  {open && (
    <div>
      <a href="/blog">Writing</a>
      <a href="/tasks">Tasks</a>
    </div>
  )}
</div>`,
      why: 'Tab finds the `span`, but Enter does not toggle it, Esc does nothing, and screen readers lack menu state.',
      right: `<ModuleSwitcher
  label="Writing"
  current={current}
  links={links}
  onOpenChange={setOpen}
/>`,
      note: 'Drive `current` from your route and give each switcher distinct labels when more than one appears.',
    },
  },
  disclosure: {
    purpose: 'Fold secondary content like tables of contents or reading notes until needed.',
    intro: 'Static disclosures need only `<details>` and `<summary>`. Try Contents (open) and Reading notes (closed) above.',
    structure: [
      { element: '<details>', attrs: 'class="ming-disclosure" open?', description: 'Add `open` to show the body initially.' },
      { element: '<summary>', attrs: 'Section label', description: 'Place the toggle label inside the first `<summary>`. Put links and buttons in the body.' },
      { element: 'Content', attrs: 'p / ol / links / toolbar', description: 'Visible when open. Your page owns lazy loading, caching, and retries.' },
    ],
    defaults: [
      'Collapsed when `open` is omitted. Remove the attribute entirely—`open="false"` still renders open.',
      'Listen to `toggle` and inspect `details.open` when reacting to state changes.',
      'Defer network fetches until the first expand; hiding content alone does not prevent eager image loads.',
    ],
    states: [
      { name: 'collapsed', description: 'Shows only the summary; Tab skips hidden links inside.' },
      { name: 'expanded', description: 'Body is visible and focusable controls join Tab order.' },
      { name: 'focus-visible', description: '2px outline offset 3px around the summary.' },
      { name: 'loading / error (app)', description: 'Show progress inside the panel; keep already-loaded text on retry failure.' },
    ],
    keyboard: [
      'Tab / Shift+Tab moves to the summary.',
      'Enter or Space toggles open/closed and keeps focus on the summary.',
      'When open, Tab walks through inner controls in DOM order.',
    ],
    a11y: [
      'Browsers announce expanded state automatically—no `aria-expanded` needed.',
      'Name the summary after the content inside, e.g. "Reading notes".',
      'On load failure, say so directly ("Could not load reading notes") with a retry action.',
    ],
    counterexample: {
      title: 'Toggling visibility with a div click handler',
      wrong: `<div class="ming-disclosure" onclick="this.classList.toggle('open')">
  <div class="summary">Reading notes</div>
  <div class="body">…</div>
</div>`,
      why: 'The heading is not focusable, exposes no open/closed state, and forces you to manage hidden focus manually.',
      right: `<details class="ming-disclosure">
  <summary>Reading notes</summary>
  <p>Loading starts when the application expands this section.</p>
</details>`,
      note: 'Native `<details>` handles keyboard and screen-reader state automatically.',
    },
  },
  dialog: {
    purpose: 'Show details or confirm an action in a modal dialog, returning focus to its trigger when closed.',
    intro: 'Click Discard draft… above: Keep editing receives focus first so pressing Enter keeps your draft safe.',
    props: [
      { name: 'title', type: 'ReactNode', defaultValue: '—', required: true, description: 'Dialog heading and accessible name. Pass `aria-label` when the title is non-text.' },
      { name: 'open', type: 'boolean', defaultValue: '—', required: true, description: '`true` opens the modal; `false` closes it.' },
      { name: 'onClose', type: '() => void', defaultValue: '—', required: true, description: 'Called once on Esc, Close click, or native form close. Set `open` to `false` here.' },
      { name: 'actions', type: 'ReactNode', defaultValue: '—', description: 'Bottom action buttons. Put Cancel before destructive actions.' },
      { name: 'children', type: 'ReactNode', defaultValue: '—', description: 'Dialog body—forms, warnings, or details.' },
      { name: 'initialFocus', type: 'RefObject<HTMLElement | null>', defaultValue: '—', description: 'Focused when opening. Point delete confirmations at Cancel.' },
      { name: 'returnFocus', type: 'RefObject<HTMLElement | null>', defaultValue: '—', description: 'Fallback target if the trigger disappeared (e.g. a deleted list row header with `tabIndex={-1}`).' },
      { name: 'className', type: 'string', defaultValue: '—', description: 'Added to `<dialog>`. Use `ming-dialog--wide` (`min(730px, 94vw)`) for history or long details.' },
    ],
    defaults: [
      'Opens via native `showModal()`, trapping focus and blocking background clicks. Default width `min(420px, 92vw)` with 26px padding.',
      'Title and Close sit at the top, followed by body and actions.',
      'Focus priority: `initialFocus`, `autoFocus`, first focusable element, then the dialog itself.',
      'Fires `onClose` once on user dismissal; flipping `open` to `false` from parent does not re-fire it.',
      'Restores focus to the previous element, or `returnFocus` if gone.',
      'Without `initialFocus`, Close typically gets focus first.',
    ],
    states: [
      { name: 'closed', description: 'Hidden and background controls work normally.' },
      { name: 'open (detail / confirm)', description: 'Tab cycles strictly inside the dialog.' },
      { name: 'danger confirmation', description: 'Pointing `initialFocus` at Cancel makes destructive confirmation deliberate.' },
      { name: 'busy action', description: 'Set `busy` or `disabled` during async work to prevent double submits.' },
      { name: 'closing via Esc / Close', description: 'Fires `onClose` once and restores focus.' },
      { name: 'trigger removed', description: 'Uses `returnFocus` when the original button was deleted; does not steal focus if both are gone.' },
    ],
    keyboard: [
      'Tab / Shift+Tab loops between Close, body controls, and action buttons.',
      'Enter or Space activates the focused button.',
      'Esc closes and restores focus.',
    ],
    a11y: [
      'Write concrete titles ("Discard draft?" instead of "Please confirm").',
      'Explain what will be lost in the body and label buttons clearly.',
      'Use a `Notice` after closing when an action changes page data.',
    ],
    counterexample: {
      title: 'Omitting onClose and Cancel',
      wrong: `<Dialog open={open} title="Discard draft?" actions={
  <Button variant="danger">Discard draft</Button>
} />`,
      why: 'Missing required `onClose` leaves state out of sync and offers no way to keep the draft.',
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
      note: 'Keep dialogs inside your `data-ming-ui="light"` container and point `initialFocus` at Keep editing.',
    },
  },
  prose: {
    purpose: 'Shared Chinese and English article typography covering body copy, headings, lists, and blockquotes.',
    intro: 'Set `lang` on the article container and reuse `.ming-prose` in both preview and published pages.',
    structure: [
      { element: '<article>', attrs: 'class="ming-prose" lang="en" | lang="zh-CN"', description: 'Wrap article text in `.ming-prose`; keep navigation outside.' },
      { element: '<h2> / <h3>', attrs: 'id (for TOC links)', description: 'Headings scale by language. Give unique IDs when linking from a table of contents.' },
      { element: '<p> / <ul> / <ol> / <blockquote>', attrs: 'standard semantics', description: 'Semantic blocks get consistent spacing automatically.' },
      { element: '<strong> / <em> / <span lang="en">', attrs: 'emphasis & language', description: 'Use `<strong>` for emphasis and mark inline language switches with `lang`.' },
      { element: '<a>', attrs: 'class="ming-link" href="…"', description: 'Underlined body links.' },
      { element: '<code>', attrs: 'inline code', description: 'Monospace on a subtle fill. Use `CodeBlock` for multi-line snippets.' },
      { element: '<table>', attrs: 'optional class="ming-table"', description: 'Scrolls horizontally without stretching the page. See `DataTable` for numeric alignment.' },
    ],
    defaults: [
      'English body: 16px / 1.45. Chinese body: 18px / 1.82. Both drop 1px below 660px.',
      'English H1/H2/H3: 28/21/17px (weight 500, 1.3). Chinese: 30/23/19px (weight 300, 1.4). Fixed on narrow screens.',
      'Fills its container width; cap line length on the wrapper (e.g. `max-width: 76ch`).',
      'No fonts are bundled—browsers fall back along the font stack.',
    ],
    states: [
      { name: 'en', description: 'Monospace body with `<strong>` rendered at weight 500.' },
      { name: 'zh', description: 'Larger size and looser leading with dotted underlines on `<strong>`.' },
      { name: 'mixed', description: 'Wrap inline English words with `<span lang="en">` for accurate pronunciation.' },
      { name: 'long words', description: 'Long words and inline code wrap inside prose; code blocks and wide tables scroll independently.' },
    ],
    keyboard: [
      'The container itself is not focusable; Tab jumps straight to links.',
      'Pages generate any TOC links and anchor IDs.',
    ],
    a11y: [
      'Set `lang` for the primary language and override only spans that switch.',
      'Keep heading levels sequential (`h2` beneath a page `h1`, then `h3`).',
      'Prefer `<strong>` over visual font-weight spans so meaning survives without CSS.',
    ],
    counterexample: {
      title: 'Styling a div instead of using a heading',
      wrong: `<article class="ming-prose">
  <div style="font-size: 24px; font-weight: 700">雨后的山脊</div>
  <p style="line-height: 1.4">走出树林，山脊在云后露出来。</p>
</article>`,
      why: 'Screen readers skip it when navigating by headings, and inline `line-height` overrides Chinese leading.',
      right: `<article class="ming-prose" lang="zh-CN">
  <h2>雨后的山脊</h2>
  <p>走出树林，<strong>山脊</strong>在云后露出来。</p>
</article>`,
      note: 'Use `<h2>` and set `lang` so narrow-screen sizing and typography stay consistent.',
    },
  },
  'code-block': {
    purpose: 'Show preformatted code with indentation intact; long lines scroll only inside the block.',
    intro: 'Narrow the window to test the long string above. Omit the toolbar when you only need static display.',
    structure: [
      { element: 'Toolbar (optional)', attrs: '.ming-code-toolbar > span + button.ming-code-copy', description: 'Language label and Copy button directly above `<pre>`. Wire `.ming-code-copy` in page JS.' },
      { element: '<pre>', attrs: 'class="ming-code" tabindex="0" aria-label="…"', description: 'Add `tabindex="0"` and a descriptive `aria-label` when horizontal keyboard scrolling is needed.' },
      { element: '<code>', attrs: 'inside <pre>', description: 'Insert code as text (escaped HTML) so browsers never execute or render tags.' },
    ],
    defaults: [
      'Preserves whitespace and scrolls long lines horizontally inside the block.',
      'Toolbar is optional—bare `<pre><code>` works fine.',
      'CSS never touches the clipboard; add click handlers and status announcements for Copy buttons.',
    ],
    states: [
      { name: 'long line', description: 'Scrolls horizontally without pushing the page sideways.' },
      { name: 'focus-visible', description: '2px outline on focusable `<pre>` elements.' },
      { name: 'copy success', description: 'Temporarily switches button text to Copied with a status announcement.' },
      { name: 'copy rejected', description: 'Keeps text selectable and prompts manual copy.' },
      { name: 'static', description: 'Readers can still select and copy without a toolbar button.' },
    ],
    keyboard: [
      'Tab focuses the `<pre>` (with `tabindex="0"`); Left/Right arrows scroll long lines.',
      'With a toolbar, Tab hits Copy first; Enter or Space copies.',
    ],
    a11y: [
      'Label each scrollable snippet clearly when a page contains more than one.',
      'Report clipboard errors plainly ("Clipboard unavailable—select and copy manually").',
    ],
    counterexample: {
      title: 'Multi-line code inside a div',
      wrong: `<div><code>const mode = 'reading'
const lines = 120;</code></div>`,
      why: 'Without `<pre>`, browsers collapse spaces and newlines whenever styles fail to load.',
      right: `<div class="ming-code-toolbar">
  <span>TypeScript</span>
  <button type="button" class="ming-code-copy">Copy</button>
</div>
<pre class="ming-code" tabindex="0" aria-label="TypeScript example"><code>const mode = 'reading'
const lines = 120</code></pre>`,
      note: 'Use `<pre><code>` and only render Copy once a handler is wired.',
    },
  },
  'data-table': {
    purpose: 'Compare multi-column data with right-aligned numbers for quick scanning.',
    intro: 'Narrow the window and scroll the table horizontally to inspect the Context column while the page stays put.',
    structure: [
      { element: '<table>', attrs: 'class="ming-table" tabindex="0" aria-label="…"', description: 'Scrolls on its own; add `tabindex="0"` for keyboard scrolling with no extra wrapper.' },
      { element: '<caption>', attrs: 'Table title', description: 'State what is compared and the units—e.g. "Request latency (ms)". Use `aria-label` if hidden.' },
      { element: '<thead> <tr> <th>', attrs: 'scope="col"', description: 'Mark column headers with `scope="col"`.' },
      { element: '<tbody> <tr> <th>', attrs: 'scope="row"', description: 'Mark row labels in the first column with `scope="row"`.' },
      { element: '<td>', attrs: 'class="num" or data-align="right"', description: 'Right-aligns numbers with tabular digits when supported. Use "—" for missing values.' },
    ],
    defaults: [
      'Capped to container width; overflows scroll inside the table.',
      'Always supply a table name and header scopes explicitly.',
      'Add `class="num"` on numeric headers and cells (`data-align="right"` also works).',
      'Plain cells are not focusable; links and buttons inside keep normal Tab behavior.',
    ],
    states: [
      { name: 'default', description: 'Hairline cell dividers, bold headers, right-aligned `.num` columns.' },
      { name: 'narrow / scroll', description: 'Scrolls horizontally inside the table on small screens.' },
      { name: 'long cell', description: 'Prose wraps; long IDs scroll inside the table.' },
      { name: 'empty / loading', description: 'Show `EmptyState` after a successful empty query; show loading or error notices beforehand.' },
    ],
    keyboard: [
      'Tab skips ordinary cells.',
      'Wide tables with `tabindex="0"` scroll with Left/Right arrows.',
      'Links inside cells remain directly tabbable.',
    ],
    a11y: [
      'Captions and `scope` let screen readers associate every value with its row and column.',
      'Include units in the caption or column header—or next to values when rows differ.',
      'Only add `tabindex="0"` when the table actually scrolls.',
    ],
    counterexample: {
      title: 'Using td cells as headers',
      wrong: `<table class="ming-table">
  <tr><td>Model</td><td>Median</td><td>P95</td></tr>
  <tr><td>Study Mono</td><td>120</td><td>240</td></tr>
</table>`,
      why: 'Screen readers cannot connect `120` to the Median column or tell what metric is being measured.',
      right: `<table class="ming-table" tabindex="0" aria-label="Request latency">
  <caption>Request latency (ms)</caption>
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
      note: 'Add a caption with units, proper `scope` headers, and `.num` for numeric columns.',
    },
  },
}
