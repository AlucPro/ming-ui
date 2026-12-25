// V11 accessibility: overflow at widths, keyboard, semantics, zoom emulation, font fallback.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRecorder, mergeResults } from '../lib/results.mjs'
import { BROWSER_CONTEXT } from '../lib/browser.mjs'
import { readJson } from '../lib/repo.mjs'

const WIDTHS = [320, 390, 660, 661, 1024, 1440]
const PAGE_WIDTHS = new Set(WIDTHS)

async function newPage(browser, { width = 1024, height = 900, offlineFonts = false } = {}) {
  const context = await browser.newContext({ ...BROWSER_CONTEXT, viewport: { width, height } })
  const blocked = []
  await context.route('**/*', async route => {
    const req = route.request()
    const url = req.url()
    let local = false
    try { local = ['127.0.0.1', 'localhost', '::1'].includes(new URL(url).hostname) } catch {}
    if (!local) { blocked.push(url); return route.abort('blockedbyclient') }
    if (offlineFonts && /\.woff2?(\?|$)/.test(url)) { blocked.push(url); return route.abort('blockedbyclient') }
    return route.continue()
  })
  const page = await context.newPage()
  await page.clock.setFixedTime(new Date('2026-12-24T10:24:00+08:00'))
  return { context, page, blocked }
}

async function overflow(page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth, innerWidth,
    bodyScrollWidth: document.body.scrollWidth,
  }))
}

async function activeInfo(page) {
  return page.evaluate(() => {
    const el = document.activeElement
    if (!el) return null
    const rect = el.getBoundingClientRect()
    const cx = Math.min(innerWidth - 1, Math.max(1, rect.left + rect.width / 2))
    const cy = Math.min(innerHeight - 1, Math.max(1, rect.top + rect.height / 2))
    const top = document.elementFromPoint(cx, cy)
    return {
      tag: el.tagName, text: (el.innerText || el.getAttribute('aria-label') || el.getAttribute('name') || '').trim().slice(0, 60),
      cls: String(el.className ?? '').slice(0, 80), visible: rect.width > 0 && rect.height > 0,
      inViewport: rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth,
      covered: !(top && (top === el || el.contains(top) || top.contains(el))),
      dialog: !!el.closest('dialog[open]'),
    }
  })
}

async function unlabeledControls(page) {
  return page.evaluate(() => {
    const controls = [...document.querySelectorAll('input:not([type=hidden]), select, textarea')].filter(el => {
      const r = el.getBoundingClientRect(); const s = getComputedStyle(el)
      return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'
    })
    return controls.filter(el => {
      const label = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label')?.innerText || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.innerText) || ''
      return !String(label).trim()
    }).map(el => el.outerHTML.slice(0, 120))
  })
}

async function interactiveSemantics(page) {
  return page.evaluate(() => {
    const bad = []
    for (const a of document.querySelectorAll('a')) {
      if (!a.hasAttribute('href') && a.getAttribute('role') !== 'link') { const r = a.getBoundingClientRect(); if (r.width > 0) bad.push('anchor without href: ' + a.outerHTML.slice(0, 80)) }
      if (a.querySelector('button, a')) bad.push('nested interactive inside anchor: ' + a.outerHTML.slice(0, 80))
    }
    for (const b of document.querySelectorAll('button')) {
      const type = b.getAttribute('type')
      if (type !== 'button' && type !== 'submit') bad.push('button missing explicit type: ' + b.outerHTML.slice(0, 80))
      if (b.querySelector('a, button')) bad.push('nested interactive inside button: ' + b.outerHTML.slice(0, 80))
    }
    return bad
  })
}

async function headings(page) {
  return page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,h4')].map(h => ({ level: +h.tagName[1], text: h.innerText.trim().slice(0, 50) })))
}

export async function run(ctx) {
  const rec = createRecorder('V11', { resultsDir: ctx.resultsDir, evidenceDir: ctx.evidenceDir, title: '可访问性与键盘' })
  const { browser, docsUrl } = ctx
  const check = (id, ok, detail = '') => rec.record(id, ok, detail)

  // ---------- 1. Horizontal overflow across widths ----------
  {
    const { context, page } = await newPage(browser, { width: 1024, height: 900 })
    try {
      const pages = [
        ['docs-home', docsUrl + '/'],
        ['docs-start', docsUrl + '/start/'],
        ['docs-foundations', docsUrl + '/foundations/'],
        ['docs-components', docsUrl + '/components/'],
        ['docs-patterns', docsUrl + '/patterns/'],
        ['docs-ai', docsUrl + '/ai/'],
        ['docs-versions', docsUrl + '/versions/'],
        ['docs-search-field', docsUrl + '/components/search-field/'],
        ['docs-dialog', docsUrl + '/components/dialog/'],
        ['docs-data-table', docsUrl + '/components/data-table/'],
      ]
      for (const [id, url] of pages) {
        await page.goto(url, { waitUntil: 'load' })
        await page.waitForSelector('main')
        let worst = null
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 })
          await page.waitForTimeout(50)
          const o = await overflow(page)
          if (o.scrollWidth > o.innerWidth + 1) worst = { width, ...o }
        }
        check('overflow-' + id, !worst, worst ? `overflow at ${worst.width}: scrollWidth ${worst.scrollWidth} > ${worst.innerWidth}` : 'no horizontal overflow at 320/390/660/661/1024/1440')
      }
    } finally { await context.close() }
  }

  // ---------- 2. Keyboard and semantics on docs components page ----------
  {
    const { context, page } = await newPage(browser, { width: 1024, height: 900 })
    const errors = []
    page.on('pageerror', error => errors.push(String(error)))
    try {
      await page.goto(docsUrl + '/components/', { waitUntil: 'load' })
      await page.waitForSelector('main')
      const unlabeled = await unlabeledControls(page)
      check('accessible-names-docs', unlabeled.length === 0, unlabeled.length ? unlabeled.slice(0, 4).join(' | ') : 'all visible inputs/selects have accessible names')
      const semantics = await interactiveSemantics(page)
      check('interactive-semantics-docs', semantics.length === 0, semantics.length ? semantics.slice(0, 4).join(' | ') : 'links have href, buttons type=button, no nested interactives')

      // Tab order: 30 Tabs, every focused element visible, none covered by sticky chrome.
      await page.locator('body').click({ position: { x: 2, y: 2 } })
      const visited = []
      let trapped = false
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press('Tab')
        const info = await activeInfo(page)
        visited.push(info)
        if (!info || !info.visible || info.covered) { trapped = true }
      }
      check('tab-order-docs', !trapped && new Set(visited.map(v => v.text + '|' + v.cls)).size >= 12, `30 tab stops, ${new Set(visited.map(v => v.text)).size} distinct; all visible and unobscured`)
      // Shift+Tab back
      await page.keyboard.press('Shift+Tab')
      const back = await activeInfo(page)
      check('shift-tab-docs', back?.visible && !back.covered, `Shift+Tab reached ${back?.tag} ${back?.text}`)

      // FilterGroup keyboard on its own page.
      await page.goto(docsUrl + '/components/filter-group/', { waitUntil: 'load' })
      await page.waitForSelector('[data-example="FilterGroup"]')
      const fgExample = page.locator('[data-example="FilterGroup"]').first()
      const group = fgExample.locator('[role=group]').first()
      const filters = group.locator('.ming-filter')
      const n = await filters.count()
      if (n >= 2) {
        const first = filters.nth(0), second = filters.nth(1)
        await first.focus()
        await page.keyboard.press('Space')
        const state1 = await group.locator('[aria-pressed="true"]').allInnerTexts()
        await second.focus()
        await page.keyboard.press('Space')
        const state2 = await group.locator('[aria-pressed="true"]').allInnerTexts()
        await second.focus()
        await page.keyboard.press('Enter')
        const state3 = await group.locator('[aria-pressed="true"]').allInnerTexts()
        check('filter-group-keyboard', state1.length === 1 && state2.length === 1 && state3.length === 1 && state1[0] === 'Posts' && state2[0] === 'Private' && state3[0] === 'Private', `Space/Space/Enter → pressed: ${state1[0]} / ${state2[0]} / ${state3[0]}`)
      } else check('filter-group-keyboard', false, 'no FilterGroup with >=2 buttons found')

      // Button: Enter and Space activate once; disabled does not; default type=button does not submit the demo form.
      await page.goto(docsUrl + '/components/button/', { waitUntil: 'load' })
      await page.waitForSelector('[data-example="Button"]')
      const buttonExample = page.locator('[data-example="Button"]').first()
      const saveButton = buttonExample.getByRole('button', { name: 'Save draft', exact: true })
      const readCounts = async () => (await buttonExample.locator('[data-testid="button-counts"]').innerText()).trim()
      const before = await readCounts()
      await saveButton.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(40)
      const afterEnter = await readCounts()
      await saveButton.focus(); await page.keyboard.press('Space'); await page.waitForTimeout(40)
      const afterSpace = await readCounts()
      check('button-enter-space', /Save draft: 1\b/.test(afterEnter) && /Save draft: 2\b/.test(afterSpace), `counts ${before} → Enter ${afterEnter} → Space ${afterSpace}`)
      await buttonExample.getByRole('button', { name: 'No type (must not submit)', exact: true }).click()
      const formCounts = (await buttonExample.locator('[data-testid="form-counts"]').innerText()).replace(/\s+/g, ' ')
      const submits = Number(/submits:\s*(\d+)/.exec(formCounts)?.[1] ?? NaN)
      const plainClicks = Number(/plain clicks:\s*(\d+)/.exec(formCounts)?.[1] ?? NaN)
      check('button-default-type', submits === 0 && plainClicks === 1, `default type=button click did not submit the form; ${formCounts}`)

      // Dialog: focus trap, Esc and return focus to the trigger.
      await page.goto(docsUrl + '/components/dialog/', { waitUntil: 'load' })
      await page.waitForSelector('[data-example="Dialog"]')
      const dialogExample = page.locator('[data-example="Dialog"]').first()
      const trigger = dialogExample.getByRole('button').first()
      await trigger.click()
      await page.waitForSelector('dialog[open]')
      const inside = await page.evaluate(() => !!document.activeElement?.closest('dialog[open]'))
      const focusFirst = await page.evaluate(() => ({ tag: document.activeElement?.tagName, text: (document.activeElement?.innerText || '').trim().slice(0, 40) }))
      let escaped = false
      for (let i = 0; i < 10; i++) { await page.keyboard.press('Tab'); if (!(await page.evaluate(() => !!document.activeElement?.closest('dialog[open]')))) escaped = true }
      for (let i = 0; i < 10; i++) { await page.keyboard.press('Shift+Tab'); if (!(await page.evaluate(() => !!document.activeElement?.closest('dialog[open]')))) escaped = true }
      await page.keyboard.press('Escape')
      await page.waitForFunction(() => !document.querySelector('dialog[open]'))
      await page.waitForTimeout(80)
      const returned = await page.evaluate(() => ({ tag: document.activeElement?.tagName, text: (document.activeElement?.innerText || '').trim().slice(0, 60) }))
      check('dialog-focus-trap', inside && !escaped, `initial focus ${focusFirst.tag} “${focusFirst.text}”; escaped=${escaped} after 20 Tab/Shift+Tab presses`)
      check('dialog-esc-return', returned.tag === 'BUTTON' && /Discard draft/.test(returned.text), `focus returned to ${returned.tag} “${returned.text}”`)

      // Notice roles, table header association and table caption on their own pages.
      await page.goto(docsUrl + '/components/notice/', { waitUntil: 'load' })
      await page.waitForSelector('[data-example="Notice"]')
      const noticeExample = page.locator('[data-example="Notice"]').first()
      const statusRoles = await noticeExample.evaluate(el => ({ alerts: el.querySelectorAll('[role=alert]').length, statuses: el.querySelectorAll('[role=status]').length }))
      await noticeExample.getByRole('button', { name: 'Error + retry', exact: true }).click()
      await page.waitForSelector('[data-example="Notice"] [role=alert]')
      const errorRoles = await noticeExample.evaluate(el => ({ alerts: el.querySelectorAll('[role=alert]').length, statuses: el.querySelectorAll('[role=status]').length, text: el.querySelector('[role=alert]')?.textContent ?? '', disabledRetry: el.querySelector('[role=alert] button')?.disabled ?? null }))
      await noticeExample.getByRole('button', { name: 'Error, no handler', exact: true }).click()
      await page.waitForTimeout(60)
      const unpaired = await noticeExample.evaluate(el => ({ alerts: el.querySelectorAll('[role=alert]').length, buttons: el.querySelectorAll('[role=alert] button').length }))
      check('notice-roles', statusRoles.statuses === 1 && statusRoles.alerts === 0 && errorRoles.alerts === 1 && errorRoles.statuses === 0 && /Retry/.test(errorRoles.text) && unpaired.alerts === 1 && unpaired.buttons === 0, JSON.stringify({ statusRoles, errorRoles, unpaired }))
      await page.goto(docsUrl + '/components/data-table/', { waitUntil: 'load' })
      await page.waitForSelector('table.ming-table')
      const tables = await page.evaluate(() => [...document.querySelectorAll('table.ming-table')].map(t => ({ caption: !!t.querySelector('caption'), headers: t.querySelectorAll('th').length, scoped: t.querySelectorAll('th[scope]').length, tabindex: t.getAttribute('tabindex') })))
      check('table-header-scope', tables.length >= 1 && tables.every(t => t.headers > 0 && t.scoped === t.headers && t.caption), JSON.stringify(tables))
      await page.setViewportSize({ width: 320, height: 800 })
      await page.waitForTimeout(120)
      const wide = await page.evaluate(() => { const t = document.querySelector('table.ming-table'); return { scrollWidth: t.scrollWidth, clientWidth: t.clientWidth, docOverflow: document.documentElement.scrollWidth > innerWidth } })
      await page.locator('table.ming-table').focus()
      await page.keyboard.press('ArrowRight')
      await page.waitForTimeout(80)
      const scrolled = await page.locator('table.ming-table').evaluate(el => el.scrollLeft)
      check('data-table-self-scroll', wide.scrollWidth > wide.clientWidth && !wide.docOverflow && scrolled > 0, JSON.stringify({ ...wide, scrolled }))
      await page.setViewportSize({ width: 1024, height: 900 })
      check('docs-no-page-errors', errors.length === 0, errors.slice(0, 3).join(' | ') || 'no page errors')
      rec.addEvidence('screenshots/V11-docs-components-1024.png', 'docs component handbook')
      await page.screenshot({ path: join(ctx.evidenceDir, 'screenshots', 'V11-docs-components-1024.png'), fullPage: false })
    } finally { await context.close() }
  }

  // ---------- 3. macOS scenario keyboard: Enter opens detail, Esc returns to row; compact rows keep target size ----------
  {
    const { context, page } = await newPage(browser, { width: 1024, height: 900 })
    try {
      await page.goto(docsUrl + '/patterns/#scenario-macos', { waitUntil: 'load' })
      await page.waitForSelector('main')
      await page.waitForSelector('#scenario-macos:not([hidden]) [data-testid="scenario-macos"]')
      const scenario = page.locator('[data-testid="scenario-macos"]').first()
      if (await scenario.count()) {
        const search = scenario.getByRole('searchbox').first()
        await search.fill('Check')
        await page.waitForTimeout(150)
        const row = scenario.locator('.ming-row-button').first()
        await row.focus()
        await page.keyboard.press('Enter')
        await page.waitForTimeout(100)
        const opened = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return { open: !!d, focusInside: !!document.activeElement?.closest('dialog[open]'), title: d?.innerText?.slice(0, 80) ?? '' } })
        await page.keyboard.press('Escape')
        await page.waitForFunction(() => !document.querySelector('dialog[open]'))
        await page.waitForTimeout(80)
        const returned = await page.evaluate(() => ({ tag: document.activeElement?.tagName, text: (document.activeElement?.innerText || '').trim().slice(0, 60), inRow: !!document.activeElement?.closest('.ming-row') }))
        check('macos-dialog-keyboard', opened.open && opened.focusInside && returned.tag === 'BUTTON' && returned.inRow, `open=${opened.open} focusInside=${opened.focusInside}; Esc returns ${returned.tag} “${returned.text}” inRow=${returned.inRow}`)
        const compact = scenario.locator('[data-testid="compact-toggle"]').first()
        if (await compact.count()) {
          const rowBefore = scenario.locator('.ming-row-button').first()
          const beforeBox = await rowBefore.boundingBox()
          await compact.check()
          await page.waitForTimeout(80)
          const afterBox = await scenario.locator('.ming-row-button').first().boundingBox()
          check('macos-compact-spacing', beforeBox && afterBox && afterBox.height < beforeBox.height && afterBox.height >= 44, `row height ${beforeBox?.height?.toFixed(1)}px → ${afterBox?.height?.toFixed(1)}px (min 44px target)`)
          await compact.uncheck()
        } else check('macos-compact-spacing', false, 'compact checkbox not found')
      } else check('macos-dialog-keyboard', false, 'macOS scenario section not found ([data-testid=scenario-macos])')
    } finally { await context.close() }
  }

  // ---------- 5. 200% zoom emulation (recorded as emulated, not OS zoom) ----------
  {
    const ZOOM_METHOD = 'Emulated browser zoom 200%: Playwright viewport 512×450 CSS px with deviceScaleFactor=2 (1024×900 physical), fixed time/fonts; not OS-level zoom or VoiceOver.'
    const { context, page } = await newPage(browser, { width: 512, height: 450 })
    try {
      // set DPR=2 for the emulation; viewport change alone would not be zoom.
      await context.close()
    } catch {}
    const zoomContext = await browser.newContext({ ...BROWSER_CONTEXT, viewport: { width: 512, height: 450 }, deviceScaleFactor: 2 })
    await zoomContext.route('**/*', async route => {
      const url = route.request().url()
      if (/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) return route.continue()
      return route.abort('blockedbyclient')
    })
    const zpage = await zoomContext.newPage()
    try {
      const targets = [['docs-home', docsUrl + '/'], ['docs-components', docsUrl + '/components/'], ['docs-patterns', docsUrl + '/patterns/']]
      for (const [id, url] of targets) {
        await zpage.goto(url, { waitUntil: 'load' })
        await zpage.waitForTimeout(120)
        const o = await overflow(zpage)
        check('zoom200-' + id, o.scrollWidth <= o.innerWidth + 1, `512 CSS px @ DPR2: scrollWidth ${o.scrollWidth} ≤ ${o.innerWidth}`)
      }
      // dialog still fits and is operable at zoomed equivalent
      await zpage.goto(docsUrl + '/components/dialog/', { waitUntil: 'load' })
      await zpage.waitForSelector('[data-example="Dialog"]')
      const trigger = zpage.locator('[data-example="Dialog"]').getByRole('button').first()
      await trigger.scrollIntoViewIfNeeded(); await trigger.click()
      await zpage.waitForSelector('dialog[open]')
      const dialogBox = await zpage.locator('dialog[open]').boundingBox()
      const dialogFits = dialogBox && dialogBox.x >= -1 && dialogBox.width <= 513 && dialogBox.y >= -1
      check('zoom200-dialog', !!dialogFits, dialogBox ? `dialog ${dialogBox.width.toFixed(0)}×${dialogBox.height.toFixed(0)} at x=${dialogBox.x.toFixed(0)}` : 'no dialog box')
      await zpage.keyboard.press('Escape')
      rec.record('zoom-method', true, ZOOM_METHOD)
    } finally { await zoomContext.close() }
  }

  // ---------- 6. System font fallback: block woff2 and verify readable, no overflow ----------
  {
    const { context, page, blocked } = await newPage(browser, { width: 390, height: 844, offlineFonts: true })
    try {
      await page.goto(docsUrl + '/foundations/', { waitUntil: 'load' })
      await page.waitForSelector('main')
      const docsFonts = await page.evaluate(() => {
        const el = document.querySelector('.ming-prose') ?? document.querySelector('main')
        const s = getComputedStyle(el)
        const r = document.documentElement
        // Measure an actual CJK glyph box to prove system fallback renders text when all woff2 are blocked.
        const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT)
        let cjkWidth = 0, cjkSample = ''
        while (walker.nextNode()) {
          const node = walker.currentNode
          const match = /[\u4e00-\u9fff]{2,}/.exec(node.data)
          if (match) {
            const range = document.createRange(); range.setStart(node, match.index); range.setEnd(node, match.index + 2)
            cjkWidth = range.getBoundingClientRect().width; cjkSample = match[0]; break
          }
        }
        return { family: s.fontFamily, scrollWidth: r.scrollWidth, innerWidth, textLen: (document.body.innerText || '').length, cjkWidth, cjkSample }
      })
      check('font-fallback-docs', docsFonts.scrollWidth <= docsFonts.innerWidth + 1 && docsFonts.textLen > 200 && docsFonts.cjkWidth > 4 && /monospace|serif|Kaiti|Songti|WenKai|sans-serif/.test(docsFonts.family), `${docsFonts.family}; CJK “${docsFonts.cjkSample}” rendered ${docsFonts.cjkWidth.toFixed(1)}px; scrollWidth ${docsFonts.scrollWidth}/${docsFonts.innerWidth}`)
    } finally { await context.close() }
  }

  // ---------- 7. Merge docs-owned V11 assertions ----------
  const docsPartPath = join(ctx.resultsDir, 'V11-docs.json')
  const docsPart = existsSync(docsPartPath) ? readJson(docsPartPath) : { code: 'V11-docs', assertions: [{ id: 'V11.docs-part-missing', ok: false, detail: 'V11-docs.json missing' }] }
  const keyboardPart = { ...rec.finish(), code: 'V11-keyboard' }
  const merged = mergeResults('V11', '可访问性、键盘、缩放与回退', [docsPart, keyboardPart], { resultsDir: ctx.resultsDir, extra: { zoomMethod: 'Emulated 200% zoom: 512×450 CSS px viewport with DPR=2; not a claim about real OS zoom or VoiceOver' } })
  return { ok: merged.ok, files: [join(ctx.resultsDir, 'V11.json')] }
}
