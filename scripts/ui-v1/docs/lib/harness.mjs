// Shared harness for the Ming UI docs acceptance scripts.
// - prepareContext(ctx): uses the lead runner's ctx (browser + docsUrl) or runs
//   standalone (builds/serves apps/ui-docs/dist on a dynamic port, launches
//   Chromium and closes everything it started).
// - openDocs(): one deterministic browser context. Every request is recorded;
//   non-origin requests (external fonts, APIs, analytics, …) are blocked and
//   counted, same-origin /api/* requests are counted separately.
// - createRecorder(): PASS/FAIL lines, result JSON and failure screenshots.

import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BROWSER_CONTEXT, FIXED_TIME, launchBrowser, settle } from '../../lib/browser.mjs'
import { serveDir } from '../../lib/servers.mjs'

export const REPO_ROOT = resolve(fileURLToPath(new URL('../../../..', import.meta.url)))

export const VIEWPORT_WIDE = { width: 1024, height: 900 }
export const VIEWPORT_MOBILE = { width: 390, height: 844 }
export const VIEWPORT_NARROW = { width: 320, height: 720 }

export function assert(condition, message) {
  if (!condition) throw new Error(message)
}

export function assertEqual(actual, expected, label = 'value') {
  const same = Object.is(actual, expected) ||
    (actual !== null && expected !== null && typeof actual === 'object' && typeof expected === 'object' && JSON.stringify(actual) === JSON.stringify(expected))
  if (!same) {
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
  }
}

export function assertIncludes(haystack, needle, label = 'text') {
  if (!String(haystack).includes(needle)) {
    throw new Error(`${label}: expected to include ${JSON.stringify(needle)}, got ${JSON.stringify(String(haystack).slice(0, 240))}`)
  }
}

export function assertGreater(actual, min, label = 'value') {
  if (!(actual > min)) throw new Error(`${label}: expected > ${min}, got ${actual}`)
}

export function assertAtLeast(actual, min, label = 'value') {
  if (!(actual >= min)) throw new Error(`${label}: expected >= ${min}, got ${actual}`)
}

export function assertLess(actual, max, label = 'value') {
  if (!(actual < max)) throw new Error(`${label}: expected < ${max}, got ${actual}`)
}

export function assertLessOrEqual(actual, max, label = 'value') {
  if (!(actual <= max)) throw new Error(`${label}: expected <= ${max}, got ${actual}`)
}

export function readRepo(repoRoot, relPath) {
  return readFileSync(join(repoRoot, relPath), 'utf8')
}

export function writeJson(file, value) {
  mkdirSync(resolve(file, '..'), { recursive: true })
  writeFileSync(file, JSON.stringify(value, null, 2) + '\n')
  return file
}

/**
 * Resolve shared runner context or standalone self-test context.
 * ctx from scripts/ui-v1/test.mjs: { repoRoot, browser, docsUrl, evidenceDir,
 * resultsDir, screenshotsDir, … }. Standalone: env DOCS_BASE_URL, EVIDENCE_DIR,
 * RESULTS_DIR, DOCS_SKIP_BUILD=1; otherwise `pnpm ui:build` then a dynamic
 * port static server for apps/ui-docs/dist is started and closed afterwards.
 */
export async function prepareContext(ctx = {}) {
  const repoRoot = ctx.repoRoot ?? REPO_ROOT
  const resultsDir = ctx.resultsDir ?? process.env.RESULTS_DIR ?? join(repoRoot, 'scripts/ui-v1/results')
  const evidenceDir = ctx.evidenceDir ?? process.env.EVIDENCE_DIR ?? join(resultsDir, 'docs-evidence')
  const screenshotsDir = ctx.screenshotsDir ?? join(evidenceDir, 'screenshots')
  mkdirSync(resultsDir, { recursive: true })
  mkdirSync(screenshotsDir, { recursive: true })

  let browser = ctx.browser ?? null
  let ownsBrowser = false
  let server = null
  let docsUrl = ctx.docsUrl ?? process.env.DOCS_BASE_URL ?? null

  if (!docsUrl) {
    const dist = join(repoRoot, 'apps/ui-docs/dist')
    if (process.env.DOCS_SKIP_BUILD !== '1') {
      console.log('[docs-test] building docs: pnpm ui:build')
      const built = spawnSync('pnpm', ['ui:build'], { cwd: repoRoot, stdio: 'inherit', env: process.env })
      if (built.status !== 0) throw new Error(`docs build failed (pnpm ui:build exited ${built.status})`)
    } else if (!existsSync(join(dist, 'index.html'))) {
      throw new Error('apps/ui-docs/dist is missing; run pnpm ui:build before running with DOCS_SKIP_BUILD=1')
    }
    server = await serveDir(dist, { name: 'docs' })
    docsUrl = server.url
    console.log(`[docs-test] serving apps/ui-docs/dist at ${docsUrl}`)
  }
  if (!browser) {
    browser = await launchBrowser()
    ownsBrowser = true
  }
  return {
    repoRoot,
    resultsDir,
    evidenceDir,
    screenshotsDir,
    browser,
    docsUrl,
    env: ctx.env ?? {},
    async cleanup() {
      if (ownsBrowser) await browser.close().catch(() => {})
      if (server) await server.close().catch(() => {})
    },
  }
}

/**
 * Opens a deterministic docs browser context.
 * Returns { context, page, state, origin, goto, close }.
 * state.requests/external/apiRequests/fontRequests/consoleErrors/pageErrors.
 */
export async function openDocs(browser, {
  baseUrl,
  viewport = VIEWPORT_WIDE,
  deviceScaleFactor = 1,
  reducedMotion = 'reduce',
  locale = BROWSER_CONTEXT.locale,
} = {}) {
  const origin = new URL(baseUrl).origin
  const context = await browser.newContext({
    ...BROWSER_CONTEXT,
    viewport,
    deviceScaleFactor,
    reducedMotion,
    locale,
    acceptDownloads: true,
  })
  try {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin })
  } catch {
    // Clipboard permissions are Chromium-specific; the copy UI falls back to execCommand.
  }

  const state = {
    requests: [],
    external: [],
    apiRequests: [],
    fontRequests: [],
    consoleErrors: [],
    pageErrors: [],
    blocked: [],
  }

  await context.route('**/*', async (route) => {
    const request = route.request()
    const url = request.url()
    state.requests.push(url)
    let parsed
    try {
      parsed = new URL(url)
    } catch {
      state.external.push(url)
      state.blocked.push({ url, reason: 'unparseable url' })
      await route.abort('blockedbyclient')
      return
    }
    if (parsed.protocol === 'blob:' || parsed.protocol === 'data:') {
      await route.continue()
      return
    }
    if (parsed.origin !== origin) {
      state.external.push(url)
      state.blocked.push({ url, reason: 'non-origin request blocked' })
      await route.abort('blockedbyclient')
      return
    }
    if (parsed.pathname === '/api' || parsed.pathname.startsWith('/api/')) state.apiRequests.push(url)
    if (request.resourceType() === 'font') state.fontRequests.push(url)
    await route.continue()
  })

  const page = await context.newPage()
  page.on('console', (message) => {
    if (message.type() === 'error') state.consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => {
    state.pageErrors.push(String(error?.message ?? error))
  })
  await page.clock.setFixedTime(FIXED_TIME)

  async function goto(path, { waitFor = 'main#content h1', timeout = 15000, settleAfter = true } = {}) {
    const target = new URL(path, origin + '/').href
    const response = await page.goto(target, { waitUntil: 'domcontentloaded', timeout })
    if (waitFor) await page.waitForSelector(waitFor, { timeout })
    if (settleAfter) await settle(page)
    return response
  }

  return {
    context,
    page,
    state,
    origin,
    goto,
    async close() {
      await context.close().catch(() => {})
    },
  }
}

/** Focused element summary used in keyboard assertions. */
export async function focused(page) {
  return page.evaluate(() => {
    const el = document.activeElement
    if (!el || el === document.body) return { tag: 'BODY', text: '', label: '', className: '', id: '', insideDialog: false }
    const dialog = el.closest('dialog')
    return {
      tag: el.tagName,
      text: (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 120),
      label: el.getAttribute('aria-label') ?? '',
      className: typeof el.className === 'string' ? el.className : '',
      id: el.id ?? '',
      dialogOpen: Boolean(dialog && dialog.open),
      insideDialog: Boolean(dialog),
      inDialog: dialog ? dialog.id || 'open-dialog' : null,
    }
  })
}

/**
 * Focuses a control and returns focus to it through the keyboard so
 * :focus-visible matches, without relying on prior pointer interaction.
 */
export async function focusByKeyboard(page, locator) {
  await locator.focus()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Shift+Tab')
}

/** Reads the current focused element's visible focus ring. */
export async function focusRing(page) {
  return page.evaluate(() => {
    const el = document.activeElement
    if (!el) return null
    const style = getComputedStyle(el)
    return {
      tag: el.tagName,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
      outlineOffset: style.outlineOffset,
    }
  })
}

export function createRecorder({ code, title, resultsDir, screenshotsDir, base = {} }) {
  const startedAt = new Date().toISOString()
  const assertions = []
  const evidence = []
  let failed = 0

  const safeName = (id) => String(id).replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '')

  function record(id, ok, detail = '') {
    const text = typeof detail === 'string' ? detail : detail === undefined ? '' : JSON.stringify(detail)
    assertions.push({ id, ok: Boolean(ok), detail: text })
    if (!ok) failed += 1
    console.log(`${ok ? 'PASS' : 'FAIL'} ${code}.${id}${text ? ' — ' + String(text).replace(/\s+/g, ' ').slice(0, 260) : ''}`)
    return Boolean(ok)
  }

  async function check(id, fn, page) {
    try {
      const detail = await fn()
      return record(id, true, detail === undefined ? '' : detail)
    } catch (error) {
      const message = String(error?.message ?? error).split('\n')[0].slice(0, 600)
      if (page) {
        const file = join(screenshotsDir, `${code}-${safeName(id)}.png`)
        try {
          await page.screenshot({ path: file, fullPage: false, animations: 'disabled', caret: 'hide' })
          evidence.push({ path: file, note: `failure screenshot for ${code}.${id}`, kind: 'failure-screenshot' })
        } catch {
          // page may be closed or unusable; the assertion failure is still recorded
        }
      }
      record(id, false, message)
      return false
    }
  }

  function addEvidence(path, note = '', kind = 'file') {
    evidence.push({ path, note, kind })
  }

  function finish(extra = {}) {
    const result = {
      code,
      title,
      startedAt,
      finishedAt: new Date().toISOString(),
      ...base,
      ...extra,
      ok: failed === 0 && extra.ok !== false,
      passed: assertions.filter((entry) => entry.ok).length,
      failed,
      assertions,
      evidence,
    }
    mkdirSync(resultsDir, { recursive: true })
    const file = join(resultsDir, `${code}.json`)
    writeFileSync(file, JSON.stringify(result, null, 2) + '\n')
    console.log(`${result.ok ? 'PASS' : 'FAIL'} ${code} ${title}: ${result.passed} passed, ${failed} failed → ${file}`)
    return result
  }

  return { record, check, addEvidence, finish, assertions, evidence, get failed() { return failed } }
}
