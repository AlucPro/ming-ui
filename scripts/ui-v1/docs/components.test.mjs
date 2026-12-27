#!/usr/bin/env node
// V03-components · component behaviour on the documentation examples.
//
// Every one of the 15 components gets at least one normal-path and one
// boundary assertion against the live example rendered from the real package
// (9 React examples import @alucpro/ming-ui-react; 6 HTML examples are injected from
// their .html source and styled by @alucpro/ming-ui-core). Additional assertions cover
// same-page multiple instances, controlled updates, IME composition, busy
// single-trigger, clear counts and focus retention, ModuleSwitcher and Dialog
// focus behaviour, Toolbar order, ListRow exclusivity, Notice/EmptyState roles
// and the keyboard/scroll behaviour of the HTML components.
//
// Run standalone:   node scripts/ui-v1/docs/components.test.mjs
// Runner contract:  export async function run(ctx)  (ctx.docsUrl/browser/…)

import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assert,
  assertEqual,
  assertGreater,
  assertIncludes,
  assertLessOrEqual,
  createRecorder,
  focused,
  openDocs,
  prepareContext,
  readRepo,
  VIEWPORT_WIDE,
} from './lib/harness.mjs'

const REACT_EXAMPLES = [
  ['Button', 'ButtonExample.tsx', '.ming-button'],
  ['SearchField', 'SearchFieldExample.tsx', '.ming-search'],
  ['FilterGroup', 'FilterGroupExample.tsx', '.ming-filters'],
  ['Toolbar', 'ToolbarExample.tsx', '.ming-toolbar'],
  ['ListRow', 'ListRowExample.tsx', '.ming-row'],
  ['Notice', 'NoticeExample.tsx', '.ming-notice'],
  ['EmptyState', 'EmptyStateExample.tsx', '.ming-empty'],
  ['ModuleSwitcher', 'ModuleSwitcherExample.tsx', '.ming-modules'],
  ['Dialog', 'DialogExample.tsx', '.ming-dialog'],
]

const HTML_EXAMPLES = [
  ['Link', 'LinkExample.html', '.ming-link'],
  ['Select', 'SelectExample.html', '.ming-select'],
  ['Disclosure', 'DisclosureExample.html', '.ming-disclosure'],
  ['Prose', 'ProseExample.html', '.ming-prose'],
  ['CodeBlock', 'CodeBlockExample.html', '.ming-code'],
  ['DataTable', 'DataTableExample.html', '.ming-table'],
]

function parseCounts(text) {
  return text.replace(/\s+/g, ' ').trim()
}

export async function run(ctx = {}) {
  const runtime = await prepareContext(ctx)
  const { repoRoot, resultsDir, screenshotsDir, browser, docsUrl } = runtime
  const rec = createRecorder({
    code: 'V03-components',
    title: 'V03 组件：15 项正常与边界、真实导入、同页多实例、IME、清空、焦点',
    resultsDir,
    screenshotsDir,
  })
  let docs
  try {
    docs = await openDocs(browser, { baseUrl: docsUrl, viewport: VIEWPORT_WIDE })
    const { page, state } = docs
    page.setDefaultTimeout(12000)

    const go = async (slug, waitFor = '[data-example]') => {
      await docs.goto(`/components/${slug}/`)
      await page.waitForSelector(waitFor)
    }
    const section = async (name, fn) => {
      try {
        await fn()
      } catch (error) {
        rec.record(`harness.${name}`, false, String(error?.message ?? error).split('\n')[0].slice(0, 300))
      }
    }
    const clipboard = () => page.evaluate(() => navigator.clipboard.readText())

    // ── Real imports and live library classes ─────────────────────────────
    await section('imports', async () => {
      await rec.check('imports.react-examples', async () => {
        for (const [name, file, selector] of REACT_EXAMPLES) {
          await go(name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(), '[data-example]')
          const source = readRepo(repoRoot, `apps/ui-docs/src/examples/${file}`)
          assertIncludes(source, "from '@alucpro/ming-ui-react'", `${file} imports @alucpro/ming-ui-react`)
          const imported = source.match(/import\s*\{([^}]+)\}\s*from\s*'@alucpro\/ming-ui-react'/s)
          assert(imported, `${file} has a named import from @alucpro/ming-ui-react`)
          assert(imported[1].split(',').map((part) => part.trim()).includes(name), `${file} imports ${name}`)
          assertIncludes(source, 'export default function', `${file} has a default export`)
          const live = page.locator(`[data-example="${name}"]`)
          assertEqual(await live.count(), 1, `${name} live wrapper`)
          assertEqual(await live.getAttribute('data-example-kind'), 'react', `${name} kind`)
          assert((await live.locator(selector).count()) > 0, `${name} live DOM uses ${selector}`)
        }
        return '9 React examples import @alucpro/ming-ui-react and render .ming-* classes'
      }, page)

      await rec.check('imports.html-examples', async () => {
        await go('link')
        for (const [name, file, selector] of HTML_EXAMPLES) {
          const source = readRepo(repoRoot, `apps/ui-docs/src/examples/${file}`)
          assert(!/from\s+'@alucpro\/ming-ui-react'/.test(source), `${file} must not import React components`)
          assert(source.includes('class="ming-'), `${file} uses .ming-* classes`)
          await go(name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(), '[data-example]')
          const live = page.locator(`[data-example="${name}"]`)
          assertEqual(await live.count(), 1, `${name} live wrapper`)
          assertEqual(await live.getAttribute('data-example-kind'), 'html', `${name} kind`)
          assert((await live.locator(selector).count()) > 0, `${name} injected DOM uses ${selector}`)
          const injected = await live.locator('.docs-html-inject').innerHTML()
          assert(injected.length > 100 && injected.includes('ming-'), `${name} injected DOM keeps the library classes`)
          assert((await live.locator('.docs-html-inject > *').count()) >= 1, `${name} injected top-level elements`)
          await go('link')
        }
        return '6 HTML examples injected verbatim with .ming-* classes'
      }, page)
    })

    // ── Link (HTML) ────────────────────────────────────────────────────────
    await section('link', async () => {
      await go('link')
      const live = page.locator('[data-example="Link"]')
      await rec.check('link.anchor', async () => {
        const internal = live.locator('a.ming-link').filter({ hasText: 'component catalogue' })
        assertEqual(await internal.count(), 1, 'internal link count')
        assertEqual(await internal.getAttribute('href'), '/components/#link', 'internal href')
        const style = await internal.evaluate((el) => {
          const s = getComputedStyle(el)
          return { decoration: s.textDecorationLine, thickness: s.textDecorationThickness }
        })
        assertEqual(style.decoration, 'underline', 'link underline')
        assertEqual(style.thickness, '1px', 'default underline thickness')
        await internal.hover()
        await page.waitForTimeout(60)
        const hover = await internal.evaluate((el) => {
          const s = getComputedStyle(el)
          return { color: s.color, thickness: s.textDecorationThickness }
        })
        assertEqual(hover.thickness, '2px', 'hover underline thickness')
        assertEqual(hover.color, 'rgb(7, 91, 128)', 'hover accent colour')
        await page.mouse.move(4, 400)
        return 'real <a class="ming-link"> underline 1px → 2px + accent on hover'
      }, page)
      await rec.check('link.external-hint', async () => {
        const external = live.locator('a.ming-link[target="_blank"]')
        assertEqual(await external.count(), 1, 'external link count')
        assertEqual(await external.getAttribute('rel'), 'noopener noreferrer', 'rel')
        assertEqual(await external.getAttribute('href'), 'https://example.com/', 'href')
        const label = await external.getAttribute('aria-label')
        assertIncludes(label, 'opens in a new tab', 'accessible external hint')
        assertEqual(await live.locator('a[role="button"], a button, button a, span.ming-link[onclick]').count(), 0, 'no fake link/button nesting')
        return 'external link: target=_blank + rel=noopener noreferrer + readable hint in the name'
      }, page)
      await rec.check('link.keyboard-enter-navigates', async () => {
        const internal = live.locator('a.ming-link').filter({ hasText: 'component catalogue' })
        await internal.focus()
        await page.keyboard.press('Enter')
        await page.waitForFunction(() => location.pathname === '/components/' && location.hash === '#link', null, { timeout: 8000 })
        await page.waitForSelector('#link')
        assertEqual(await page.evaluate(() => document.getElementById('link')?.id), 'link', 'anchor target exists')
        return 'Enter on the anchor navigates to /components/#link'
      }, page)
    })

    // ── Button (React) ─────────────────────────────────────────────────────
    await section('button', async () => {
      await go('button')
      const live = page.locator('[data-example="Button"]')
      const save = live.getByRole('button', { name: 'Save draft', exact: true })
      const preview = live.getByRole('button', { name: 'Preview', exact: true })
      const remove = live.getByRole('button', { name: 'Delete draft', exact: true })
      const unavailable = live.getByRole('button', { name: 'Unavailable', exact: true })
      const publish = live.getByRole('button', { name: 'Publish', exact: true })

      await rec.check('button.variants-and-click', async () => {
        assertEqual(await save.getAttribute('type'), 'button', 'default type')
        assertEqual(await save.getAttribute('class'), 'ming-button ming-button--primary', 'primary classes')
        assertEqual(await preview.getAttribute('class'), 'ming-button ming-button--plain', 'plain classes')
        assertEqual(await remove.getAttribute('class'), 'ming-button ming-button--danger', 'danger classes')
        await save.focus()
        await page.keyboard.press('Enter')
        await save.focus()
        await page.keyboard.press('Space')
        await save.click()
        await preview.click()
        await remove.click()
        const counts = parseCounts(await live.locator('[data-testid="button-counts"]').innerText())
        assertEqual(counts, 'Save draft: 3 · Preview: 1 · Delete draft: 1', 'counts after Enter/Space/click')
        return counts
      }, page)

      await rec.check('button.disabled-boundary', async () => {
        assert(await unavailable.isDisabled(), 'Unavailable is disabled')
        assertEqual(await unavailable.getAttribute('class'), 'ming-button ming-button--plain', 'disabled keeps class')
        await unavailable.evaluate((el) => el.click())
        await page.waitForTimeout(40)
        const counts = parseCounts(await live.locator('[data-testid="button-counts"]').innerText())
        assertEqual(counts, 'Save draft: 3 · Preview: 1 · Delete draft: 1', 'disabled click does not fire')
        return 'disabled attribute set; programmatic click ignored'
      }, page)

      await rec.check('button.busy-single-trigger', async () => {
        await publish.click()
        const busy = live.getByRole('button', { name: 'Publishing…', exact: true })
        assertEqual(await busy.getAttribute('aria-busy'), 'true', 'aria-busy')
        assert(await busy.isDisabled(), 'busy disables the button')
        assertIncludes(await live.locator('[data-testid="publish-state"]').innerText(), 'Busy: publish is locked · accepted clicks: 1', 'first click accepted')
        // Repeated clicks while busy: native click, forced MouseEvent and extra Programmatic click.
        await busy.evaluate((el) => {
          el.click()
          el.click()
          el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        })
        await page.waitForTimeout(60)
        let stateText = parseCounts(await live.locator('[data-testid="publish-state"]').innerText())
        assertIncludes(stateText, 'accepted clicks: 1', 'busy ignores repeated clicks')
        await live.getByRole('button', { name: 'Finish publishing', exact: true }).click()
        await page.waitForTimeout(40)
        stateText = parseCounts(await live.locator('[data-testid="publish-state"]').innerText())
        assertIncludes(stateText, 'Idle', 'finish returns to idle')
        assert(!(await live.getByRole('button', { name: 'Publish', exact: true }).isDisabled()), 'Publish is enabled again')
        await live.getByRole('button', { name: 'Publish', exact: true }).click()
        await page.waitForTimeout(40)
        assertIncludes(parseCounts(await live.locator('[data-testid="publish-state"]').innerText()), 'accepted clicks: 2', 'second action after reset')
        await live.getByRole('button', { name: 'Finish publishing', exact: true }).click()
        return 'busy: disabled + aria-busy + busyLabel; 3 extra activations ignored; reset allows one more'
      }, page)

      await rec.check('button.form-type-boundary', async () => {
        assertEqual(await live.getByRole('button', { name: 'No type (must not submit)', exact: true }).getAttribute('type'), 'button', 'default type=button')
        assertEqual(await live.getByRole('button', { name: 'Submit form', exact: true }).getAttribute('type'), 'submit', 'explicit submit')
        await live.getByRole('button', { name: 'No type (must not submit)', exact: true }).click()
        await page.waitForTimeout(40)
        assertEqual(parseCounts(await live.locator('[data-testid="form-counts"]').innerText()), 'submits: 0 · plain clicks: 1', 'default button does not submit the form')
        await live.getByRole('button', { name: 'Submit form', exact: true }).click()
        await page.waitForTimeout(40)
        assertEqual(parseCounts(await live.locator('[data-testid="form-counts"]').innerText()), 'submits: 1 · plain clicks: 1', 'explicit submit submits once')
        return 'default type=button does not submit; type=submit submits once'
      }, page)
    })

    // ── SearchField (React) ────────────────────────────────────────────────
    await section('search-field', async () => {
      await go('search-field')
      const live = page.locator('[data-example="SearchField"]')
      const input = live.getByRole('searchbox', { name: 'Search posts', exact: true })
      const disabledInput = live.getByRole('searchbox', { name: /disabled/ })
      const stateEl = live.locator('[data-testid="search-state"]')
      const readState = async () => {
        const text = (await stateEl.innerText()).replace(/\s+/g, ' ').trim()
        const match = text.match(/^value “(.*)” · onValueChange: (\d+) · onClear: (\d+) · composing: (yes|no)$/)
        assert(match, `search state format: ${text}`)
        return { value: match[1], changes: Number(match[2]), clears: Number(match[3]), composing: match[4] === 'yes' }
      }

      await rec.check('search-field.controlled-and-clear', async () => {
        assertEqual(await input.getAttribute('type'), 'search', 'type=search')
        assertEqual(await input.getAttribute('aria-label'), 'Search posts', 'label is aria-label')
        assertEqual(await live.locator('button').count(), 3, 'only the three example buttons exist (no custom clear control inside SearchField)')
        assertEqual(parseCounts(await input.getAttribute('class')), 'ming-search', 'ming-search class')
        let s = await readState()
        assertEqual(s, { value: '', changes: 0, clears: 0, composing: false }, 'initial state')

        await live.getByRole('button', { name: 'Focus search input', exact: true }).click()
        assertEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Search posts', 'ref focuses the input')

        await input.focus()
        await page.keyboard.type('ab')
        s = await readState()
        assertEqual(s.value, 'ab', 'typed value')
        assertEqual(s.changes, 2, 'two input events')
        assertEqual(s.clears, 0, 'no clear yet')

        await live.getByRole('button', { name: 'Set “quiet reading” from outside', exact: true }).click()
        await page.waitForTimeout(50)
        assertEqual(await input.inputValue(), 'quiet reading', 'controlled value follows external update')
        s = await readState()
        assertEqual(s.changes, 2, 'external update does not call onValueChange')
        assertEqual(s.clears, 0, 'external update does not call onClear')

        await input.fill('')
        s = await readState()
        assertEqual(s.value, '', 'user clear empties the value')
        assertEqual(s.changes, 3, 'user clear fires one onValueChange("")')
        assertEqual(s.clears, 1, 'user clear fires one onClear()')
        assertEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Search posts', 'focus stays on input after clear')

        // Clearing an already empty field must not fire onClear again.
        await input.evaluate((el) => el.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward', data: '' })))
        await page.waitForTimeout(40)
        s = await readState()
        assertEqual(s.clears, 1, 'clearing empty value does not call onClear')
        assertEqual(s.changes, 3, 'clearing empty value does not call onValueChange')

        // Keyboard delete to empty also notifies exactly once.
        await page.keyboard.type('x')
        await page.keyboard.press('Backspace')
        s = await readState()
        assertEqual(s.value, '', 'keyboard delete clears')
        assertEqual(s.changes, 5, 'type + backspace = two onValueChange calls')
        assertEqual(s.clears, 2, 'keyboard clear calls onClear once')
        assertEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Search posts', 'focus stays on input after keyboard clear')

        // External clear (value set to '') must not call onClear.
        await page.keyboard.type('y')
        s = await readState()
        assertEqual(s.clears, 2, 'typing does not call onClear')
        await live.getByRole('button', { name: 'Clear from outside (no onClear)', exact: true }).click()
        await page.waitForTimeout(50)
        assertEqual(await input.inputValue(), '', 'external clear empties the input')
        s = await readState()
        assertEqual(s.changes, 6, 'external clear does not call onValueChange')
        assertEqual(s.clears, 2, 'external clear does not call onClear')
        return 'controlled value; clear → onValueChange("") once + onClear once, focus retained; external empty no onClear; empty-field clear no-op'
      }, page)

      await rec.check('search-field.ime-composition', async () => {
        await input.fill('')
        const before = await readState()
        await input.fill('你')
        await page.waitForTimeout(40)
        await page.evaluate(() => {
          const el = document.querySelector('[data-example="SearchField"] input[type="search"]')
          el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: 'ni' }))
        })
        await page.waitForTimeout(60)
        let s = await readState()
        assertEqual(s.composing, true, 'compositionstart → composing=true')
        assertEqual(s.changes, before.changes + 1, 'typing 你 fired one change')
        await page.evaluate(() => {
          const el = document.querySelector('[data-example="SearchField"] input[type="search"]')
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '')
          el.dispatchEvent(new InputEvent('input', { bubbles: true, data: '', inputType: 'deleteContentBackward', isComposing: true }))
        })
        await page.waitForTimeout(70)
        s = await readState()
        assertEqual(s.value, '', 'value during composition update')
        assertEqual(s.composing, true, 'still composing')
        assertEqual(s.changes, before.changes + 2, 'composition update calls onValueChange once')
        assertEqual(s.clears, before.clears, 'clearing during composition MUST NOT call onClear')
        await page.evaluate(() => {
          const el = document.querySelector('[data-example="SearchField"] input[type="search"]')
          el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: 'ni' }))
        })
        await page.waitForTimeout(70)
        s = await readState()
        assertEqual(s.composing, false, 'compositionend → composing=false')
        assertEqual(s.clears, before.clears, 'compositionend alone does not call onClear')
        return 'compositionstart → composing; clear while composing: onValueChange but no onClear; compositionend → false'
      }, page)

      await rec.check('search-field.disabled-boundary', async () => {
        assert(await disabledInput.isDisabled(), 'disabled search is disabled')
        assertEqual(await disabledInput.inputValue(), '2026', 'disabled value visible')
        assertEqual(await disabledInput.getAttribute('aria-label'), 'Search archived posts (disabled)', 'disabled keeps its name')
        const focusedDisabled = await disabledInput.evaluate((el) => { el.focus(); return document.activeElement === el })
        assertEqual(focusedDisabled, false, 'disabled input cannot take focus')
        await disabledInput.evaluate((el) => el.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'x' })))
        assertEqual(await disabledInput.inputValue(), '2026', 'disabled value unchanged')
        return 'disabled: value visible, not focusable, no callbacks'
      }, page)
    })

    // ── FilterGroup (React) ────────────────────────────────────────────────
    await section('filter-group', async () => {
      await go('filter-group')
      const live = page.locator('[data-example="FilterGroup"]')
      const group = live.getByRole('group', { name: 'Post groups', exact: true })
      const stateEl = live.locator('[data-testid="filter-state"]')
      const pressed = async (scope) => scope.locator('button[aria-pressed="true"]').allInnerTexts()

      await rec.check('filter-group.single-pressed-and-same-item', async () => {
        assertEqual(await group.count(), 1, 'role=group with label')
        const buttons = group.locator('button.ming-filter')
        assertEqual(await buttons.count(), 3, 'three filter buttons')
        assertEqual(await buttons.evaluateAll((els) => els.map((el) => el.getAttribute('type'))), ['button', 'button', 'button'], 'type=button')
        assertEqual(await pressed(group), ['Posts'], 'one pressed initially')
        await group.getByRole('button', { name: 'Private', exact: true }).click()
        assertEqual(parseCounts(await stateEl.innerText()), 'value: private · onChange calls: 1 · last: private', 'first click')
        assertEqual(await pressed(group), ['Private'], 'only Private pressed')
        await group.getByRole('button', { name: 'Private', exact: true }).click()
        assertEqual(parseCounts(await stateEl.innerText()), 'value: private · onChange calls: 2 · last: private', 'clicking the current item still calls onChange')
        assertEqual(await pressed(group), ['Private'], 'still exactly one pressed')
        return 'one aria-pressed=true; same-item click calls onChange again'
      }, page)

      await rec.check('filter-group.controlled-and-keyboard', async () => {
        await live.getByRole('button', { name: 'Set value to Trash from outside', exact: true }).click()
        await page.waitForTimeout(40)
        assertEqual(await pressed(group), ['Trash'], 'external controlled update moves pressed')
        assertIncludes(parseCounts(await stateEl.innerText()), 'value: trash · onChange calls: 2', 'external update does not call onChange')
        const privateButton = group.getByRole('button', { name: 'Private', exact: true })
        await privateButton.focus()
        await page.keyboard.press('Space')
        await page.waitForTimeout(40)
        assertEqual(await pressed(group), ['Private'], 'Space activates the focused filter')
        assertIncludes(parseCounts(await stateEl.innerText()), 'onChange calls: 3', 'Space → onChange')
        const postsButton = group.getByRole('button', { name: 'Posts', exact: true })
        await postsButton.focus()
        await page.keyboard.press('Enter')
        await page.waitForTimeout(40)
        assertEqual(await pressed(group), ['Posts'], 'Enter activates the focused filter')
        assertIncludes(parseCounts(await stateEl.innerText()), 'onChange calls: 4', 'Enter → onChange')
        return 'external value update is reflected; Space/Enter each call onChange once'
      }, page)

      await rec.check('filter-group.disabled-boundary', async () => {
        const disabledGroup = live.getByRole('group', { name: 'Archived groups (disabled)', exact: true })
        const buttons = disabledGroup.locator('button')
        assertEqual(await buttons.count(), 2, 'disabled group buttons rendered')
        const allDisabled = await buttons.evaluateAll((els) => els.every((el) => el.disabled))
        assert(allDisabled, 'all buttons disabled')
        assertEqual(await pressed(disabledGroup), ['All items'], 'disabled group keeps one pressed state')
        await buttons.first().evaluate((el) => el.click())
        assertEqual(await pressed(disabledGroup), ['All items'], 'disabled click does nothing')
        return 'disabled: all buttons disabled, pressed state visible, no callback'
      }, page)
    })

    // ── Toolbar (React) ────────────────────────────────────────────────────
    await section('toolbar', async () => {
      await go('toolbar')
      const live = page.locator('[data-example="Toolbar"]')
      const toolbar = live.locator('.ming-toolbar').first()
      const stateEl = live.locator('[data-testid="toolbar-state"]')

      await rec.check('toolbar.order-and-actions', async () => {
        const dom = await toolbar.evaluate((el) => {
          const leading = el.querySelector('.ming-toolbar-leading')
          const actions = el.querySelector('.ming-toolbar-actions')
          return {
            leadingFirst: Boolean(leading && actions && (leading.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING)),
            leadingText: leading?.textContent ?? '',
            actionsText: actions?.textContent ?? '',
            leadingControls: [...(leading?.querySelectorAll('button') ?? [])].map((b) => b.textContent?.trim()),
            actionControls: [...(actions?.querySelectorAll('button') ?? [])].map((b) => b.textContent?.trim()),
          }
        })
        assert(dom.leadingFirst, 'leading wrapper precedes actions wrapper in DOM')
        assertEqual(dom.leadingControls, ['All items', 'Drafts'], 'FilterGroup controls live in leading')
        assertEqual(dom.actionControls, ['Preview', 'Save draft'], 'action buttons live in actions')
        await live.getByRole('button', { name: 'Drafts', exact: true }).click()
        await live.getByRole('button', { name: 'Preview', exact: true }).click()
        await live.getByRole('button', { name: 'Save draft', exact: true }).click()
        await page.waitForTimeout(40)
        assertEqual(parseCounts(await stateEl.innerText()), 'view: drafts · preview: 1 · save: 1 · sticky: off', 'controls inside toolbar work')
        return 'DOM order leading → actions; actions stay on the right; all controls operate'
      }, page)

      await rec.check('toolbar.sticky-boundary', async () => {
        assert(!(await toolbar.evaluate((el) => el.classList.contains('ming-toolbar--sticky'))), 'not sticky initially')
        const checkbox = live.locator('label.docs-check input[type="checkbox"]')
        await checkbox.check()
        await page.waitForTimeout(40)
        assert(await toolbar.evaluate((el) => el.classList.contains('ming-toolbar--sticky')), 'sticky class applied')
        assertEqual(await toolbar.evaluate((el) => getComputedStyle(el).position), 'sticky', 'position sticky')
        const sticky = await page.evaluate(() => {
          const box = document.querySelector('[data-testid="toolbar-scroll"]')
          const bar = box?.querySelector('.ming-toolbar')
          if (!box || !bar) return null
          box.scrollTop = 110
          const b = bar.getBoundingClientRect()
          const c = box.getBoundingClientRect()
          return { delta: Math.round((b.top - c.top) * 10) / 10, scrollTop: box.scrollTop, visible: b.bottom > c.top }
        })
        assert(sticky && sticky.scrollTop > 0, 'scroll region scrolled')
        assertLessOrEqual(Math.abs(sticky.delta), 1.5, 'sticky toolbar stays at the top of its scroll region')
        await checkbox.uncheck()
        await page.waitForTimeout(40)
        assertEqual(await toolbar.evaluate((el) => getComputedStyle(el).position), 'static', 'non-sticky position')
        return `sticky pins toolbar to the scroll region top (delta ${sticky.delta}px); unchecked → static`
      }, page)

      await rec.check('toolbar.narrow-wrap-order', async () => {
        await page.setViewportSize({ width: 320, height: 800 })
        await page.waitForTimeout(80)
        const info = await page.evaluate(() => {
          const live = document.querySelector('[data-example="Toolbar"]')
          const bar = live?.querySelector('.ming-toolbar')
          const leading = bar?.querySelector('.ming-toolbar-leading')
          const actions = bar?.querySelector('.ming-toolbar-actions')
          if (!bar || !leading || !actions) return null
          const r = bar.getBoundingClientRect()
          const buttons = [...bar.querySelectorAll('button')].map((b) => b.textContent?.trim())
          return {
            wrap: getComputedStyle(bar).flexWrap,
            right: r.right,
            viewport: innerWidth,
            order: (leading.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING) ? 'leading-before-actions' : 'reversed',
            buttons,
          }
        })
        assert(info, 'toolbar present')
        assertEqual(info.wrap, 'wrap', 'toolbar allows wrapping')
        assertEqual(info.order, 'leading-before-actions', 'DOM order preserved at 320px')
        assert(info.right <= info.viewport + 1, `toolbar fits the 320px viewport (right ${info.right})`)
        assertEqual(info.buttons, ['All items', 'Drafts', 'Preview', 'Save draft'], 'tab order stays leading → actions at 320px')
        await page.setViewportSize(VIEWPORT_WIDE)
        await page.waitForTimeout(60)
        return '320px: flex-wrap with leading before actions in DOM and tab order'
      }, page)
    })

    // ── ListRow (React) ────────────────────────────────────────────────────
    await section('list-row', async () => {
      await go('list-row')
      const live = page.locator('[data-example="ListRow"]')
      const stateEl = live.locator('[data-testid="listrow-state"]')
      const rows = live.locator('li.ming-row')

      await rec.check('list-row.exclusive-actions', async () => {
        assertEqual(await rows.count(), 4, 'four rows')
        const shape = await rows.evaluateAll((els) => els.map((li) => ({
          interactive: li.querySelectorAll('a, button').length,
          anchor: li.querySelectorAll('a.ming-row-title').length,
          button: li.querySelectorAll('button.ming-row-button[type="button"]').length,
          action: li.classList.contains('ming-row--action'),
          nested: li.querySelectorAll('a button, button a, button button, a a').length,
          disabled: li.querySelector('button')?.disabled ?? null,
        })))
        assertEqual(shape[0], { interactive: 1, anchor: 1, button: 0, action: false, nested: 0, disabled: null }, 'link row shape')
        assertEqual(shape[1], { interactive: 1, anchor: 0, button: 1, action: true, nested: 0, disabled: false }, 'action row shape')
        assertEqual(shape[2], { interactive: 1, anchor: 0, button: 1, action: true, nested: 0, disabled: true }, 'disabled action row')
        assertEqual(shape[3], { interactive: 1, anchor: 0, button: 1, action: true, nested: 0, disabled: false }, 'long-title action row')
        assertEqual(await rows.nth(0).locator('a').getAttribute('href'), '#example', 'link row href')
        assertIncludes(await rows.nth(1).innerText(), '10:24', 'meta rendered')
        assertIncludes(await rows.nth(1).innerText(), 'Failed', 'trailing rendered')
        assertEqual(await live.locator('a[role="button"], button[role="link"]').count(), 0, 'no role spoofing')
        return 'each row has exactly one link or button; link vs action rows exclusive; no nesting'
      }, page)

      await rec.check('list-row.activation-and-disabled', async () => {
        const actionRow = rows.nth(1).locator('button.ming-row-button')
        await actionRow.click()
        assertEqual(parseCounts(await stateEl.innerText()), 'activated: Check backup integrity · count: 1', 'click activates once')
        await actionRow.focus()
        await page.keyboard.press('Enter')
        await page.keyboard.press('Space')
        await page.waitForTimeout(40)
        assertEqual(parseCounts(await stateEl.innerText()), 'activated: Check backup integrity · count: 3', 'Enter and Space activate once each')

        const disabled = rows.nth(2).locator('button')
        assert(await disabled.isDisabled(), 'disabled action row button disabled')
        await disabled.evaluate((el) => el.click())
        await page.waitForTimeout(40)
        assertEqual(parseCounts(await stateEl.innerText()), 'activated: Check backup integrity · count: 3', 'disabled row does not fire')

        await rows.nth(3).locator('button').click()
        await page.waitForTimeout(40)
        assertEqual(parseCounts(await stateEl.innerText()), 'activated: long title · count: 4', 'long-title row activates')
        return 'onActivate fires once per click/Enter/Space; disabled row does not fire; long-title row works'
      }, page)

      await rec.check('list-row.link-navigation-and-wrap', async () => {
        const link = rows.nth(0).locator('a.ming-link.ming-row-title')
        await link.click()
        await page.waitForFunction(() => location.hash === '#example', null, { timeout: 5000 })
        assertEqual(await page.evaluate(() => location.pathname), '/components/list-row/', 'link row stays on the component page (same-page target)')
        await page.waitForTimeout(80)
        const wrap = await page.evaluate(() => {
          const live = document.querySelector('[data-example="ListRow"]')
          const row = live?.querySelectorAll('li.ming-row')[3]
          const title = row?.querySelector('.ming-row-title')
          const button = row?.querySelector('.ming-row-button')
          if (!row || !title || !button) return null
          const r = row.getBoundingClientRect()
          const b = button.getBoundingClientRect()
          return { rowH: r.height, right: Math.max(r.right, b.right), viewport: innerWidth, titleH: title.getBoundingClientRect().height }
        })
        assert(wrap, 'long row exists')
        assert(wrap.titleH > 30, `long title wraps onto more than one line (${wrap.titleH}px)`)
        assert(wrap.right <= wrap.viewport + 1, 'long row stays inside the viewport')
        return 'link row navigates to #example; long title wraps within the row'
      }, page)
    })

    // ── Notice (React) ─────────────────────────────────────────────────────
    await section('notice', async () => {
      await go('notice')
      const live = page.locator('[data-example="Notice"]')
      const stateEl = live.locator('[data-testid="notice-state"]')
      const pick = async (label) => {
        await live.getByRole('group', { name: 'Notice state', exact: true }).getByRole('button', { name: label, exact: true }).click()
        await page.waitForTimeout(60)
      }

      await rec.check('notice.status-and-role', async () => {
        const status = live.locator('.ming-notice--status')
        assertEqual(await status.count(), 1, 'one status notice')
        assertEqual(await status.getAttribute('role'), 'status', 'status notice role=status')
        assertIncludes(await status.innerText(), 'Draft saved', 'status message')
        assertEqual(await live.getByRole('alert').count(), 0, 'status mode has no alert')
        await pick('Status + action')
        const actionNotice = live.locator('.ming-notice--status')
        assertIncludes(await actionNotice.innerText(), 'Export finished', 'status+action message')
        const action = actionNotice.locator('button.ming-notice-action')
        assertEqual(await action.innerText(), 'View log', 'action label')
        assert(!(await action.isDisabled()), 'paired status action is enabled')
        await action.click()
        await page.waitForTimeout(40)
        assertIncludes(parseCounts(await stateEl.innerText()), 'log views: 1', 'status action handler ran')
        return 'status role; optional paired action renders an enabled button and fires onAction'
      }, page)

      await rec.check('notice.error-alert-and-unpaired-boundary', async () => {
        await pick('Error + retry')
        const alert = live.getByRole('alert')
        assertEqual(await alert.count(), 1, 'error notice is role=alert')
        assertEqual(await alert.getAttribute('role'), 'alert', 'explicit role=alert')
        assertIncludes(await alert.innerText(), 'Refresh failed. Showing results from 10:24.', 'error names the failed action and retained results')
        const retry = alert.getByRole('button', { name: 'Retry', exact: true })
        assert(!(await retry.isDisabled()), 'paired Retry is enabled')
        await retry.click()
        await page.waitForTimeout(50)
        assertIncludes(await alert.innerText(), 'Retry attempts: 1', 'Retry handler updated the message')
        assertIncludes(parseCounts(await stateEl.innerText()), 'retry clicks: 1', 'onAction called once')
        assertEqual(await live.locator('.ming-notice--status').count(), 0, 'no status notice in error mode')

        await pick('Error, no handler')
        const unpaired = live.getByRole('alert')
        assertEqual(await unpaired.count(), 1, 'unpaired action still renders the alert')
        assertEqual(await unpaired.locator('button').count(), 0, 'action without onAction renders no button at all')
        assertEqual(await live.getByRole('button', { name: 'Retry', exact: true }).count(), 0, 'no dead Retry button anywhere')
        assertIncludes(parseCounts(await stateEl.innerText()), 'retry clicks: 1', 'no callback fired for the unpaired action')
        return 'error role=alert; paired Retry fires once; action without onAction renders no button (no dead Retry)'
      }, page)
    })

    // ── EmptyState (React) ─────────────────────────────────────────────────
    await section('empty-state', async () => {
      await go('empty-state')
      const live = page.locator('[data-example="EmptyState"]')
      const stateEl = live.locator('[data-testid="empty-state-actions"]')
      const pick = async (label) => {
        await live.getByRole('group', { name: 'Empty state reason', exact: true }).getByRole('button', { name: label, exact: true }).click()
        await page.waitForTimeout(60)
      }

      await rec.check('empty-state.empty', async () => {
        const empty = live.locator('.ming-empty')
        assertEqual(await empty.count(), 1, 'one empty state')
        assertEqual(await empty.getAttribute('data-reason'), 'empty', 'default reason=empty')
        assertIncludes(await empty.innerText(), 'No posts yet', 'empty message')
        assertEqual(await empty.getAttribute('role'), null, 'empty state is not an alert')
        assertEqual(await empty.evaluate((el) => el.tagName), 'P', 'root is a paragraph')
        const action = empty.getByRole('button', { name: '+ New post', exact: true })
        assertEqual(await empty.locator('.ming-empty-action').count(), 1, 'action slot wrapper')
        await action.click()
        await page.waitForTimeout(40)
        assertIncludes(parseCounts(await stateEl.innerText()), 'action clicks: 1', 'empty action fires')
        return 'reason=empty, message, action slot; not an alert'
      }, page)

      await rec.check('empty-state.filtered', async () => {
        await pick('No matches')
        const filtered = live.locator('.ming-empty')
        assertEqual(await filtered.getAttribute('data-reason'), 'filtered', 'reason=filtered')
        assertIncludes(await filtered.innerText(), 'No posts match these filters', 'filtered message')
        assert(!(await filtered.innerText()).includes('No posts yet'), 'filtered copy differs from empty copy')
        const action = filtered.getByRole('button', { name: 'Clear search', exact: true })
        await action.click()
        await page.waitForTimeout(40)
        assertIncludes(parseCounts(await stateEl.innerText()), 'action clicks: 2', 'filtered action fires')
        return 'reason=filtered with Clear search; both reasons and actions differ'
      }, page)
    })

    // ── ModuleSwitcher (React) ─────────────────────────────────────────────
    await section('module-switcher', async () => {
      await go('module-switcher')
      const live = page.locator('[data-example="ModuleSwitcher"]')
      const triggerA = live.getByRole('button', { name: 'Writing', exact: true })
      const triggerB = live.getByRole('button', { name: 'Tasks', exact: true })
      const navA = live.locator('nav[aria-label="Writing workspace modules"]')
      const navB = live.locator('nav[aria-label="Tasks workspace modules"]')
      const stateEl = live.locator('[data-testid="modules-state"]')
      const state = async () => parseCounts(await stateEl.innerText())

      await rec.check('module-switcher.ids-and-current', async () => {
        assertEqual(await triggerA.count(), 1, 'trigger A')
        assertEqual(await triggerB.count(), 1, 'trigger B')
        assertEqual(await navA.count(), 1, 'nav A')
        assertEqual(await navB.count(), 1, 'nav B')
        const ids = await live.evaluate((el) => [...el.querySelectorAll('.ming-modules-trigger')].map((b) => b.getAttribute('aria-controls')))
        assertEqual(ids.length, 2, 'two triggers')
        assert(ids[0] && ids[1] && ids[0] !== ids[1], `each instance gets a unique menu id (${ids.join(', ')})`)
        assertEqual(await triggerA.getAttribute('aria-controls'), await navA.getAttribute('id'), 'A controls its own nav')
        assertEqual(await triggerB.getAttribute('aria-controls'), await navB.getAttribute('id'), 'B controls its own nav')
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'false', 'A closed initially')
        assertEqual(await triggerB.getAttribute('aria-expanded'), 'false', 'B closed initially')
        assert(await navA.evaluate((el) => el.hidden), 'nav A hidden')
        assert(await navB.evaluate((el) => el.hidden), 'nav B hidden')
        const currentA = await navA.locator('a[aria-current="page"]').allInnerTexts()
        const currentB = await navB.locator('a[aria-current="page"]').allInnerTexts()
        assertEqual(currentA.length, 1, 'A has one current link')
        assertIncludes(currentA[0], 'Writing', 'A current is Writing')
        assertEqual(currentB.length, 1, 'B has one current link')
        assertIncludes(currentB[0], 'Tasks', 'B current is Tasks')
        assertEqual(await navA.locator('a', { hasText: 'Tasks' }).getAttribute('href'), '/patterns/#scenario-macos', 'real href on non-current links')
        assertEqual(await navA.locator('a', { hasText: 'Tasks' }).getAttribute('aria-current'), null, 'non-current link has no aria-current')
        return `unique ids (${ids.join(' / ')}); one aria-current=page per instance; links are real hrefs`
      }, page)

      await rec.check('module-switcher.keyboard-open-esc', async () => {
        await triggerA.focus()
        await page.keyboard.press('Enter')
        await page.waitForTimeout(70)
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'true', 'Enter opens A')
        assert(!(await navA.evaluate((el) => el.hidden)), 'nav A visible')
        assertIncludes(await state(), 'A: open · B: closed', 'only A open')
        assertEqual(await triggerB.getAttribute('aria-expanded'), 'false', 'B stays closed')
        await page.keyboard.press('Tab')
        await page.waitForTimeout(40)
        const tabbedText = await page.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, ' ').trim() ?? '')
        assertIncludes(tabbedText, 'Writing', 'Tab enters the menu at the current link')
        assertEqual(await page.evaluate(() => document.activeElement?.tagName), 'A', 'first menu stop is the current link')
        await page.keyboard.press('Escape')
        await page.waitForTimeout(70)
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'false', 'Esc closes A')
        assert(await navA.evaluate((el) => el.hidden), 'nav A hidden after Esc')
        assertEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Writing', 'Esc returns focus to trigger A')
        assertIncludes(await state(), 'A: closed · B: closed', 'closed after Esc')
        return 'Enter opens; Tab reaches links; Esc closes and returns focus to the trigger'
      }, page)

      await rec.check('module-switcher.current-item-and-space', async () => {
        await triggerA.focus()
        await page.keyboard.press('Space')
        await page.waitForTimeout(70)
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'true', 'Space opens A')
        const currentLink = navA.locator('a[aria-current="page"]')
        await currentLink.click()
        await page.waitForTimeout(80)
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'false', 'current item click closes the menu')
        assertEqual(await page.evaluate(() => location.pathname), '/components/module-switcher/', 'current item click does not navigate')
        assertEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Writing', 'focus returns to trigger')

        await triggerA.click()
        await page.waitForTimeout(60)
        await triggerB.click()
        await page.waitForTimeout(70)
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'false', 'opening B closes A (pointerdown outside)')
        assertEqual(await triggerB.getAttribute('aria-expanded'), 'true', 'B open')
        assertIncludes(await state(), 'A: closed · B: open', 'B independent of A')
        assertEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Tasks', 'clicking B keeps focus on B trigger')
        await page.keyboard.press('Escape')
        await page.waitForTimeout(70)
        assertEqual(await triggerB.getAttribute('aria-expanded'), 'false', 'Esc closes B')
        assert(await navA.evaluate((el) => el.hidden), 'A remains closed')
        assertEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Tasks', 'Esc returns focus to trigger B')
        return 'current item closes + refocuses without navigating; Space opens; two instances are independent'
      }, page)

      await rec.check('module-switcher.outside-click-and-focus-out', async () => {
        await triggerA.click()
        await page.waitForTimeout(70)
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'true', 'A open')
        await page.locator('main#content h1').click()
        await page.waitForTimeout(80)
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'false', 'outside click closes A')
        assert(await navA.evaluate((el) => el.hidden), 'nav A hidden after outside click')
        assertEqual(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), null, 'outside click does not steal focus back to the trigger')
        assertIncludes(await state(), 'A: closed', 'state closed after outside click')

        await triggerA.click()
        await page.waitForTimeout(70)
        await page.keyboard.press('Tab') // Writing link
        await page.keyboard.press('Tab') // Tasks link
        assertEqual(await page.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, ' ').trim()), 'Tasks', 'focused Tasks link')
        await page.keyboard.press('Tab') // leaves the menu
        await page.waitForTimeout(90)
        assertEqual(await triggerA.getAttribute('aria-expanded'), 'false', 'focus leaving closes A')
        assert(await navA.evaluate((el) => el.hidden), 'nav A hidden after focus-out')
        const focusMovedOn = await page.evaluate(() => {
          const root = document.querySelectorAll('[data-example="ModuleSwitcher"] .ming-modules')[0]
          return Boolean(root && document.activeElement && !root.contains(document.activeElement))
        })
        assertEqual(focusMovedOn, true, 'focus moves on to the next control instead of being pulled back')
        return 'outside click and focus-out close the menu without stealing focus'
      }, page)
    })

    // ── Dialog (React) ─────────────────────────────────────────────────────
    await section('dialog', async () => {
      await go('dialog')
      const live = page.locator('[data-example="Dialog"]')
      const trigger = live.getByRole('button', { name: 'Discard draft…', exact: true })
      const historyTrigger = live.getByRole('button', { name: 'Open version history', exact: true })
      const stateEl = live.locator('[data-testid="dialog-state"]')
      const state = async () => parseCounts(await stateEl.innerText())
      const openDialog = () => page.locator('dialog.ming-dialog[open]')
      const activeText = async () => page.evaluate(() => (document.activeElement?.innerText ?? document.activeElement?.getAttribute('aria-label') ?? '').replace(/\s+/g, ' ').trim())
      const insideOpenDialog = () => page.evaluate(() => { const a = document.activeElement; const d = document.querySelector('dialog.ming-dialog[open]'); return Boolean(a && d && d.contains(a)) })
      const dialogIds = async () => page.evaluate(() => [...document.querySelectorAll('[data-example="Dialog"] dialog.ming-dialog')].map((d) => d.getAttribute('aria-labelledby')))

      await rec.check('dialog.initial-focus-and-dom-order', async () => {
        await trigger.focus()
        await page.keyboard.press('Enter')
        await page.waitForSelector('dialog.ming-dialog[open]')
        await page.waitForTimeout(160)
        assertEqual(await openDialog().count(), 1, 'one open dialog')
        assertEqual(await activeText(), 'Keep editing', 'initialFocus points at Keep editing (cancel)')
        assert(await insideOpenDialog(), 'focus is inside the open dialog')
        const structure = await openDialog().evaluate((dialog) => {
          const head = dialog.querySelector('.ming-dialog-head')
          const close = dialog.querySelector('.ming-dialog-close')
          const actions = dialog.querySelector('.ming-dialog-actions')
          const title = dialog.querySelector('.ming-dialog-title')
          const children = [...dialog.children].map((el) => el.className || el.tagName)
          return {
            labelledby: dialog.getAttribute('aria-labelledby'),
            titleId: title?.id ?? null,
            titleText: title?.textContent ?? '',
            closeBeforeActions: Boolean(close && actions && (close.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING)),
            closeBeforeChildren: Boolean(head && children.indexOf('ming-dialog-head') === 0),
            closeLabel: close?.getAttribute('aria-label') ?? null,
            closeText: close?.textContent ?? '',
            children,
          }
        })
        assertEqual(structure.labelledby, structure.titleId, 'aria-labelledby points at the title node')
        assertEqual(structure.titleText, 'Discard draft?', 'dialog title text')
        assert(structure.closeBeforeActions, 'head Close precedes the actions in DOM order')
        assertEqual(structure.closeLabel, 'Close', 'built-in close accessible name')
        assertEqual(structure.closeText, 'Close', 'built-in close visible text')
        assertEqual(structure.children, ['ming-dialog-head', 'P', 'docs-meta', 'ming-dialog-actions'], 'DOM: head → body (children) → actions')
        const ids = await dialogIds()
        assert(ids[0] && ids[1] && ids[0] !== ids[1], `two dialog instances have unique title ids (${ids.join(' / ')})`)
        return 'opens with initialFocus on Keep editing; head Close → children → actions; unique ids across two dialogs'
      }, page)

      await rec.check('dialog.focus-trap-tab-shift-tab', async () => {
        const seq = []
        for (let i = 0; i < 3; i += 1) {
          await page.keyboard.press('Tab')
          await page.waitForTimeout(35)
          seq.push({ text: await activeText(), inside: await insideOpenDialog() })
        }
        assert(seq.every((step) => step.inside), `Tab stays inside: ${JSON.stringify(seq)}`)
        assertEqual(seq.map((step) => step.text), ['Discard draft', 'Close', 'Keep editing'], 'Tab order: Keep editing → Discard draft → Close (wrap) → Keep editing')
        const back = []
        for (let i = 0; i < 3; i += 1) {
          await page.keyboard.press('Shift+Tab')
          await page.waitForTimeout(35)
          back.push({ text: await activeText(), inside: await insideOpenDialog() })
        }
        assert(back.every((step) => step.inside), `Shift+Tab stays inside: ${JSON.stringify(back)}`)
        assertEqual(back.map((step) => step.text), ['Close', 'Discard draft', 'Keep editing'], 'Shift+Tab wraps: Keep editing → Close → Discard draft → Keep editing')
        return 'Tab and Shift+Tab cycle Close ↔ actions and never leave the dialog'
      }, page)

      await rec.check('dialog.esc-single-callback-and-return', async () => {
        await page.keyboard.press('Escape')
        await page.waitForTimeout(150)
        assertEqual(await openDialog().count(), 0, 'Esc closes the dialog')
        const afterEsc = await state()
        assertIncludes(afterEsc, 'discard onClose calls: 1', 'Esc calls onClose exactly once')
        assertIncludes(afterEsc, 'kept: 0 · discarded: 0', 'Esc performed no action')
        assertEqual(await page.evaluate(() => document.activeElement?.innerText?.replace(/\s+/g, ' ').trim()), 'Discard draft…', 'focus returns to the trigger')
        await page.keyboard.press('Escape')
        await page.waitForTimeout(60)
        assertIncludes(await state(), 'discard onClose calls: 1', 'Esc on a closed dialog changes nothing')
        return 'Esc: one onClose, no action, focus returns to the triggering button'
      }, page)

      await rec.check('dialog.close-button-and-external-actions', async () => {
        await trigger.focus()
        await page.keyboard.press('Enter')
        await page.waitForSelector('dialog.ming-dialog[open]')
        await page.waitForTimeout(120)
        await openDialog().locator('.ming-dialog-close').click()
        await page.waitForTimeout(150)
        assertEqual(await openDialog().count(), 0, 'Close button closes')
        assertIncludes(await state(), 'discard onClose calls: 2', 'Close button calls onClose once')
        assertEqual(await page.evaluate(() => document.activeElement?.innerText?.replace(/\s+/g, ' ').trim()), 'Discard draft…', 'Close returns focus to trigger')

        await trigger.click()
        await page.waitForSelector('dialog.ming-dialog[open]')
        await page.waitForTimeout(120)
        await openDialog().getByRole('button', { name: 'Keep editing', exact: true }).click()
        await page.waitForTimeout(140)
        assertEqual(await openDialog().count(), 0, 'Keep editing closes')
        let s = await state()
        assertIncludes(s, 'discard onClose calls: 2', 'external close via Keep editing does not call onClose')
        assertIncludes(s, 'kept: 1', 'Keep editing counted once')
        assertEqual(await page.evaluate(() => document.activeElement?.innerText?.replace(/\s+/g, ' ').trim()), 'Discard draft…', 'focus returns after external close')

        await trigger.click()
        await page.waitForSelector('dialog.ming-dialog[open]')
        await page.waitForTimeout(120)
        await openDialog().getByRole('button', { name: 'Discard draft', exact: true }).click()
        await page.waitForTimeout(140)
        assertEqual(await openDialog().count(), 0, 'Discard draft closes')
        s = await state()
        assertIncludes(s, 'discard onClose calls: 2', 'external close via Discard draft does not call onClose')
        assertIncludes(s, 'kept: 1 · discarded: 1', 'discarded counted once')
        assertEqual(await page.evaluate(() => document.activeElement?.innerText?.replace(/\s+/g, ' ').trim()), 'Discard draft…', 'focus returns to the trigger after Discard draft')
        return 'Close→onClose once; Keep editing/Discard draft are external closes: no onClose, counts once, focus returns'
      }, page)

      await rec.check('dialog.second-instance-history', async () => {
        await historyTrigger.focus()
        await page.keyboard.press('Enter')
        await page.waitForSelector('dialog.ming-dialog[open]')
        await page.waitForTimeout(160)
        const historyDialog = openDialog()
        assertIncludes(await historyDialog.getAttribute('class'), 'ming-dialog--wide', 'history dialog uses the wide modifier')
        assertEqual(await activeText(), 'Close', 'default first focusable is the head Close')
        assertEqual(await historyDialog.locator('.ming-dialog-title').innerText(), 'Version history', 'history title')
        const order = []
        for (let i = 0; i < 3; i += 1) {
          await page.keyboard.press('Tab')
          await page.waitForTimeout(35)
          order.push({ text: await activeText(), inside: await insideOpenDialog() })
        }
        assert(order.every((step) => step.inside), 'Tab loops inside the history dialog')
        assertEqual(order.map((step) => step.text), ['Back to editor', 'Close', 'Back to editor'], 'history dialog Tab cycle (Close ↔ Back to editor)')
        await page.keyboard.press('Escape')
        await page.waitForTimeout(150)
        assertEqual(await openDialog().count(), 0, 'Esc closes history')
        let s = await state()
        assertIncludes(s, 'history Close/Esc calls: 1', 'history Esc onClose once')
        assertIncludes(s, 'discard onClose calls: 2', 'first dialog counter untouched')
        assertEqual(await page.evaluate(() => document.activeElement?.innerText?.replace(/\s+/g, ' ').trim()), 'Open version history', 'focus returns to the history trigger')

        await historyTrigger.click()
        await page.waitForSelector('dialog.ming-dialog[open]')
        await page.waitForTimeout(120)
        await openDialog().getByRole('button', { name: 'Back to editor', exact: true }).click()
        await page.waitForTimeout(140)
        assertEqual(await openDialog().count(), 0, 'Back to editor closes history')
        s = await state()
        assertIncludes(s, 'history Close/Esc calls: 1', 'external close via Back to editor does not call onClose')
        assertIncludes(s, 'last: history closed with Back to editor', 'history action recorded')
        assertEqual(await page.evaluate(() => document.activeElement?.innerText?.replace(/\s+/g, ' ').trim()), 'Open version history', 'focus returns to history trigger after external close')
        return 'second instance: wide, default focus on Close, Tab cycle, Esc/Close callback once, external close no callback, focus returns'
      }, page)

      await rec.check('dialog.native-close', async () => {
        await trigger.click()
        await openDialog().evaluate(dialog => dialog.close())
        await page.waitForFunction(() => document.querySelector('[data-testid="dialog-state"]')?.textContent.includes('discard onClose calls: 3'))
        await trigger.click()
        await openDialog().waitFor()
        await page.keyboard.press('Escape')
        await openDialog().waitFor({ state: 'detached' })
        assertIncludes(await state(), 'discard onClose calls: 4', 'one notification per native or Esc close')
        return 'native close notifies once and allows reopening'
      }, page)
    })

    // ── Select (HTML) ──────────────────────────────────────────────────────
    await section('select', async () => {
      await go('select')
      const live = page.locator('[data-example="Select"]')
      const topic = live.getByLabel('Topic', { exact: true })
      const year = live.getByLabel('Year', { exact: true })
      const status = live.getByLabel('Status (disabled)', { exact: true })

      await rec.check('select.labelled-native-options', async () => {
        assertEqual(await live.locator('select.ming-select').count(), 3, 'three native selects')
        assertEqual(await live.locator('[role="listbox"], [role="combobox"]').count(), 0, 'no custom dropdown')
        assertEqual(await topic.evaluate((el) => el.tagName), 'SELECT', 'native select')
        assertEqual(await topic.getAttribute('name'), 'topic', 'name')
        assertEqual(await topic.inputValue(), '', 'default value = all')
        assertEqual(await topic.locator('option').evaluateAll((opts) => opts.map((o) => [o.value, o.textContent])), [['', 'All topics'], ['code', 'Code'], ['life', 'Life'], ['writing', 'Writing']], 'topic options; empty value means all')
        const yearOptions = await year.locator('option').evaluateAll((opts) => opts.map((o) => [o.value, o.textContent]))
        assertEqual(yearOptions.filter(([value]) => value === '').length, 1, 'only All years uses the empty value')
        assert(yearOptions.some(([value, text]) => value === 'undated' && text === 'Undated'), 'Undated is an explicit value, separate from empty')
        return 'native selects with label/for names; empty = all; Undated = "undated"'
      }, page)

      await rec.check('select.change-and-disabled-boundary', async () => {
        await topic.selectOption('code')
        await year.selectOption('undated')
        assertEqual(await topic.inputValue(), 'code', 'topic changed')
        assertEqual(await year.inputValue(), 'undated', 'year changed')
        assertEqual(await year.locator('option:checked').innerText(), 'Undated', 'Undated selected')
        assert(await status.isDisabled(), 'third select is disabled')
        assertEqual(await status.inputValue(), 'published', 'disabled keeps its value')
        const focused = await status.evaluate((el) => { el.focus(); return document.activeElement === el })
        assertEqual(focused, false, 'disabled select is not focusable')
        await year.focus()
        await page.keyboard.press('Tab')
        const afterTab = await page.evaluate(() => ({ id: document.activeElement?.id ?? '', isDisabled: document.activeElement?.hasAttribute('disabled') ?? false }))
        assert(afterTab.id !== 'example-status' && afterTab.isDisabled === false, 'Tab skips the disabled select and reaches an enabled control')
        return 'change updates only its own value; disabled is not focusable and keeps its value'
      }, page)
    })

    // ── Disclosure (HTML) ──────────────────────────────────────────────────
    await section('disclosure', async () => {
      await go('disclosure')
      const live = page.locator('[data-example="Disclosure"]')
      const details = live.locator('details.ming-disclosure')
      const first = details.nth(0)
      const second = details.nth(1)

      await rec.check('disclosure.native-toggle-and-keyboard', async () => {
        assertEqual(await details.count(), 2, 'two native details')
        assert(await first.evaluate((el) => el.open), 'first starts open')
        assert(!(await second.evaluate((el) => el.open)), 'second starts collapsed')
        assertEqual(await first.locator('summary').innerText(), 'Contents', 'first summary text')
        assert((await first.locator('a.ming-link').count()) >= 3, 'links inside the open disclosure')
        assertEqual(await live.locator('div.ming-disclosure, [role="button"].summary').count(), 0, 'no simulated disclosure')
        await second.locator('summary').focus()
        await page.keyboard.press('Enter')
        await page.waitForTimeout(60)
        assert(await second.evaluate((el) => el.open), 'Enter opens the collapsed disclosure')
        assert(await second.locator('p').first().isVisible(), 'collapsed content is visible after Enter')
        assertEqual(await page.evaluate(() => document.activeElement?.tagName), 'SUMMARY', 'focus stays on the summary')
        await page.keyboard.press('Space')
        await page.waitForTimeout(60)
        assert(!(await second.evaluate((el) => el.open)), 'Space closes the disclosure again')
        assert(!(await second.locator('p').first().isVisible()), 'content hidden after Space')
        assertEqual(await first.locator('a.ming-link').first().evaluate((el) => el.tabIndex), 0, 'links in an open disclosure are tabbable')
        return 'native details/summary: Enter opens, Space closes, focus stays on the summary'
      }, page)
    })

    // ── Prose (HTML) ───────────────────────────────────────────────────────
    await section('prose', async () => {
      await go('prose')
      const live = page.locator('[data-example="Prose"]')
      const articles = live.locator('article.ming-prose')
      const getStyle = (selector, props) => page.evaluate(({ selector, props }) => {
        const el = document.querySelector(selector)
        if (!el) return null
        const s = getComputedStyle(el)
        const out = {}
        for (const prop of props) out[prop] = s[prop]
        return out
      }, { selector, props })

      await rec.check('prose.bilingual-type-scale', async () => {
        assertEqual(await articles.count(), 2, 'two prose samples (en + zh-CN)')
        assertEqual(await articles.nth(0).getAttribute('lang'), 'en', 'en article lang')
        assertEqual(await articles.nth(1).getAttribute('lang'), 'zh-CN', 'zh article lang')
        const en = 'article.ming-prose[lang="en"]'
        const zh = 'article.ming-prose[lang="zh-CN"]'
        const enBody = await getStyle(`${en} p`, ['fontSize', 'lineHeight', 'fontWeight'])
        const zhBody = await getStyle(`${zh} p`, ['fontSize', 'lineHeight', 'fontWeight'])
        assertEqual(enBody, { fontSize: '16px', lineHeight: '23.2px', fontWeight: '300' }, 'en body 16 / 1.45 / 300')
        assertEqual(zhBody, { fontSize: '18px', lineHeight: '32.76px', fontWeight: '300' }, 'zh body 18 / 1.82 / 300')
        const enH2 = await getStyle(`${en} h2`, ['fontSize', 'lineHeight', 'fontWeight', 'fontFamily'])
        const enH3 = await getStyle(`${en} h3`, ['fontSize'])
        const zhH2 = await getStyle(`${zh} h2`, ['fontSize', 'lineHeight', 'fontWeight'])
        const zhH3 = await getStyle(`${zh} h3`, ['fontSize'])
        assertEqual(enH2.fontSize, '21px', 'en h2 21px')
        assertEqual(enH2.fontWeight, '500', 'en heading weight 500')
        assertEqual(enH2.lineHeight, '27.3px', 'en heading line-height 1.3')
        assertEqual(enH3.fontSize, '17px', 'en h3 17px')
        assertEqual(zhH2.fontSize, '23px', 'zh h2 23px')
        assertEqual(zhH2.fontWeight, '300', 'zh heading weight 300')
        assertEqual(zhH2.lineHeight, '32.2px', 'zh heading line-height 1.4')
        assertEqual(zhH3.fontSize, '19px', 'zh h3 19px')
        const enStrong = await getStyle(`${en} strong`, ['fontWeight', 'textDecorationLine'])
        assertEqual(enStrong, { fontWeight: '500', textDecorationLine: 'none' }, 'en strong = weight 500, no underline')
        const zhStrong = await getStyle(`${zh} strong`, ['fontWeight', 'textDecorationLine', 'textDecorationStyle'])
        assertEqual(zhStrong, { fontWeight: '300', textDecorationLine: 'underline', textDecorationStyle: 'dotted' }, 'zh strong = dotted underline, weight 300')
        assertEqual(await live.locator('blockquote').count(), 2, 'blockquotes rendered')
        assertEqual(await live.locator('ul > li').count(), 2, 'list items rendered')
        assertEqual(await live.locator('code').count(), 2, 'inline code rendered')
        assertEqual(await live.locator('a.ming-link').count(), 2, 'prose links rendered as anchors')
        const wrap = await getStyle(`${en}`, ['overflowWrap'])
        assertEqual(wrap.overflowWrap, 'anywhere', 'prose wraps long tokens')
        return 'en 16/1.45/300, zh 18/1.82/300; headings en 21/17@500 1.3, zh 23/19@300 1.4; emphasis differs; wrap anywhere'
      }, page)

      await rec.check('prose.mobile-and-long-token-boundary', async () => {
        await page.setViewportSize({ width: 390, height: 844 })
        await page.waitForTimeout(80)
        const en = await getStyle('article.ming-prose[lang="en"] p', ['fontSize', 'lineHeight'])
        const zh = await getStyle('article.ming-prose[lang="zh-CN"] p', ['fontSize', 'lineHeight'])
        const enH2 = await getStyle('article.ming-prose[lang="en"] h2', ['fontSize'])
        const zhH2 = await getStyle('article.ming-prose[lang="zh-CN"] h2', ['fontSize'])
        assertEqual(en, { fontSize: '15px', lineHeight: '21.75px' }, 'en body 15 / 1.45 at ≤660px')
        assertEqual(zh, { fontSize: '17px', lineHeight: '30.94px' }, 'zh body 17 / 1.82 at ≤660px')
        assertEqual(enH2.fontSize, '21px', 'en heading size unchanged at ≤660px')
        assertEqual(zhH2.fontSize, '23px', 'zh heading size unchanged at ≤660px')

        await page.setViewportSize({ width: 320, height: 800 })
        await page.waitForTimeout(80)
        const longToken = await page.evaluate(() => {
          const live = document.querySelector('[data-example="Prose"]')
          const code = [...document.querySelectorAll('[data-example="Prose"] code')].find((el) => el.textContent?.includes('ming-token-with-a-very-long'))
          if (!live || !code) return null
          const lr = live.getBoundingClientRect()
          const cr = code.getBoundingClientRect()
          return { right: cr.right, liveRight: lr.right, height: cr.height, pageOverflow: document.documentElement.scrollWidth - innerWidth }
        })
        assert(longToken, 'long inline token exists')
        assert(longToken.right <= longToken.liveRight + 1, `long token stays inside the prose column (code right ${longToken.right} ≤ ${longToken.liveRight})`)
        assert(longToken.height > 30, `long token wraps to multiple lines (${longToken.height}px)`)
        assertEqual(longToken.pageOverflow, 0, 'no page horizontal overflow at 320px')
        await page.setViewportSize(VIEWPORT_WIDE)
        await page.waitForTimeout(80)
        return '≤660px: en 15, zh 17, headings unchanged; long token wraps inside the prose at 320px with no page overflow'
      }, page)
    })

    // ── CodeBlock (HTML) ───────────────────────────────────────────────────
    await section('code-block', async () => {
      await go('code-block')
      const live = page.locator('[data-example="CodeBlock"]')
      const pre = live.locator('pre.ming-code')

      await rec.check('code-block.structure-copy-and-whitespace', async () => {
        assertEqual(await pre.count(), 2, 'two native pre blocks')
        const structure = await live.evaluate((el) => {
          const toolbar = el.querySelector('.ming-code-toolbar')
          const first = el.querySelector('pre.ming-code')
          const second = el.querySelectorAll('pre.ming-code')[1]
          return {
            toolbarCount: el.querySelectorAll('.ming-code-toolbar').length,
            adjacent: Boolean(toolbar && first && toolbar.nextElementSibling === first),
            copyText: toolbar?.querySelector('.ming-code-copy')?.textContent ?? null,
            firstTabindex: first?.getAttribute('tabindex'),
            firstLabel: first?.getAttribute('aria-label'),
            secondHasToolbar: Boolean(second?.previousElementSibling?.classList.contains('ming-code-toolbar')),
            whiteSpace: first ? getComputedStyle(first).whiteSpace : null,
            firstText: first?.querySelector('code')?.textContent ?? '',
            secondText: second?.textContent ?? '',
            firstHasCode: Boolean(first?.querySelector('code')),
            secondHasCode: Boolean(second?.querySelector('code')),
          }
        })
        assertEqual(structure.toolbarCount, 1, 'one optional toolbar')
        assert(structure.adjacent, 'toolbar is immediately before the first pre')
        assertEqual(structure.copyText, 'Copy', 'copy button text')
        assertEqual(structure.firstTabindex, '0', 'scrollable pre is focusable')
        assert(structure.firstLabel && structure.firstLabel.length > 0, 'pre has an accessible label')
        assertEqual(structure.secondHasToolbar, false, 'static block without toolbar is valid')
        assertEqual(structure.whiteSpace, 'pre', 'whitespace preserved')
        assert(structure.firstHasCode && structure.secondHasCode, 'both blocks contain <code>')
        assert(structure.firstText.includes('\n'), 'first code keeps line breaks')
        assert(structure.firstText.startsWith("const mode = 'reading'\nconst maxWidth = 76\n"), 'source line breaks intact')
        assertEqual(await pre.first().evaluate((el) => getComputedStyle(el).overflowX), 'auto', 'local horizontal scroll')

        const copyButton = live.locator('.ming-code-copy')
        await copyButton.click()
        await page.waitForTimeout(150)
        assertEqual(await copyButton.innerText(), 'Copied', 'copy feedback')
        const clip = await clipboard()
        assertEqual(clip, structure.firstText, 'clipboard receives the exact code text')
        assertIncludes(await live.locator('[role="status"]').last().innerText(), '已复制', 'live status announces success')
        return 'toolbar immediately before pre; Copy copies the exact code and shows Copied; static block without toolbar remains valid'
      }, page)

      await rec.check('code-block.long-line-scroll-boundary', async () => {
        await page.setViewportSize({ width: 320, height: 800 })
        await page.waitForTimeout(80)
        const box = await pre.first().evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, overflowX: getComputedStyle(el).overflowX, pageOverflow: document.documentElement.scrollWidth - innerWidth }))
        assertGreater(box.scrollWidth, box.clientWidth, 'long line overflows inside the code block')
        assertEqual(box.overflowX, 'auto', 'overflow is handled by the block itself')
        assertEqual(box.pageOverflow, 0, 'page does not scroll horizontally')
        await pre.first().focus()
        const before = await pre.first().evaluate((el) => el.scrollLeft)
        await page.keyboard.press('ArrowRight')
        await page.keyboard.press('ArrowRight')
        await page.waitForTimeout(80)
        const after = await pre.first().evaluate((el) => el.scrollLeft)
        assert(after > before, `ArrowRight scrolls the focused code block (${before} → ${after})`)
        await page.setViewportSize(VIEWPORT_WIDE)
        await page.waitForTimeout(80)
        return '320px: code scrolls only inside pre.ming-code and ArrowRight scrolls it when focused'
      }, page)
    })

    // ── DataTable (HTML) ───────────────────────────────────────────────────
    await section('data-table', async () => {
      await go('data-table')
      const live = page.locator('[data-example="DataTable"]')
      const table = live.locator('table.ming-table')

      await rec.check('data-table.semantics-and-numeric-alignment', async () => {
        assertEqual(await table.count(), 1, 'one native table')
        const info = await table.evaluate((el) => {
          const cs = getComputedStyle(el)
          const colHeaders = [...el.querySelectorAll('thead th')].map((th) => ({ text: th.textContent?.trim(), scope: th.getAttribute('scope'), align: getComputedStyle(th).textAlign }))
          const rowHeaders = [...el.querySelectorAll('tbody th')].map((th) => ({ text: th.textContent?.trim(), scope: th.getAttribute('scope') }))
          const numeric = [...el.querySelectorAll('td.num')].map((td) => ({ align: getComputedStyle(td).textAlign, numeric: getComputedStyle(td).fontVariantNumeric }))
          const tdHeaders = [...el.querySelectorAll('thead td, tbody td:not(.num)')].length
          return {
            tag: el.tagName,
            caption: el.querySelector('caption')?.textContent?.trim() ?? '',
            aria: el.getAttribute('aria-label'),
            tabindex: el.getAttribute('tabindex'),
            display: cs.display,
            overflowX: cs.overflowX,
            colHeaders,
            rowHeaders,
            numeric,
            plainDataCells: tdHeaders,
          }
        })
        assertEqual(info.tag, 'TABLE', 'native table')
        assertEqual(info.caption, '请求耗时（毫秒）', 'caption present')
        assertEqual(info.aria, '请求耗时（毫秒）', 'accessible name on the scrollable table')
        assertEqual(info.tabindex, '0', 'scrollable table is focusable')
        assertEqual(info.display, 'block', 'table is its own scroll container')
        assertEqual(info.overflowX, 'auto', 'overflow-x auto on table.ming-table')
        assertEqual(info.colHeaders.map((h) => h.scope), ['col', 'col', 'col', 'col', 'col'], 'every column header has scope=col')
        assertEqual(info.colHeaders.map((h) => h.text), ['Model', 'Median', 'P95', 'Samples', 'Context'], 'header texts')
        assertEqual(info.rowHeaders.map((h) => h.scope), ['row', 'row', 'row'], 'every row header has scope=row')
        assertEqual(info.numeric.length, 9, '9 numeric cells (3 rows × 3 numeric columns)')
        assert(info.numeric.every((cell) => cell.align === 'right' && cell.numeric === 'tabular-nums'), 'numeric cells are right aligned with tabular numerals')
        assert(info.plainDataCells >= 3, 'non-numeric Context cells are td')
        return 'native table.ming-table is the scroll region; caption + aria-label; th scope col/row; 9 numeric cells right-aligned tabular-nums'
      }, page)

      await rec.check('data-table.inner-scroll-boundary', async () => {
        await page.setViewportSize({ width: 320, height: 800 })
        await page.waitForTimeout(80)
        const before = await table.evaluate((el) => ({ scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, scrollLeft: el.scrollLeft, pageOverflow: document.documentElement.scrollWidth - innerWidth }))
        assertGreater(before.scrollWidth, before.clientWidth, 'wide table overflows inside its own scroll area at 320px')
        assertEqual(before.pageOverflow, 0, 'page itself does not overflow at 320px')
        await table.focus()
        await page.keyboard.press('ArrowRight')
        await page.keyboard.press('ArrowRight')
        await page.waitForTimeout(90)
        const after = await table.evaluate((el) => el.scrollLeft)
        assert(after > before.scrollLeft, `ArrowRight scrolls the focused table (${before.scrollLeft} → ${after})`)
        await page.setViewportSize(VIEWPORT_WIDE)
        await page.waitForTimeout(80)
        return '320px: only table.ming-table scrolls; focused table scrolls with ArrowRight; no page overflow'
      }, page)
    })

    // ── Network / console hygiene for the whole run ────────────────────────
    await rec.check('runtime.no-external-api-or-errors', async () => {
      assertEqual(state.external.length, 0, `external requests: ${JSON.stringify(state.external.slice(0, 4))}`)
      assertEqual(state.apiRequests.length, 0, `same-origin /api requests: ${JSON.stringify(state.apiRequests.slice(0, 4))}`)
      assertEqual(state.fontRequests.length, 0, `font requests: ${JSON.stringify(state.fontRequests.slice(0, 4))}`)
      assertEqual(state.pageErrors.length, 0, `page errors: ${JSON.stringify(state.pageErrors.slice(0, 4))}`)
      assertEqual(state.consoleErrors.length, 0, `console errors: ${JSON.stringify(state.consoleErrors.slice(0, 4))}`)
      return `${state.requests.length} same-origin requests, 0 external, 0 /api, 0 fonts, 0 console/page errors`
    })
  } finally {
    if (docs) await docs.close()
    await runtime.cleanup()
  }

  const result = rec.finish()
  return { ok: result.ok, files: [join(resultsDir, 'V03-components.json')] }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  run().then((result) => {
    if (!result.ok) process.exitCode = 1
  }).catch((error) => {
    console.error('[V03-components] fatal:', error)
    process.exitCode = 1
  })
}
