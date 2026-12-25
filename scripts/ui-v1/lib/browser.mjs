import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

export const FIXED_TIME = new Date('2026-12-24T10:24:00+08:00')
export const VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 1024, height: 900 },
]

export const BROWSER_CONTEXT = {
  locale: 'en-US',
  timezoneId: 'Asia/Shanghai',
  colorScheme: 'light',
  reducedMotion: 'reduce',
  deviceScaleFactor: 1,
  serviceWorkers: 'block',
  acceptDownloads: false,
}

export async function launchBrowser() {
  const browser = await chromium.launch({ headless: true })
  return browser
}

export function browserEnv(browser) {
  return {
    node: process.version,
    pnpm: '10.7.1',
    playwright: '1.62.0',
    chromium: browser.version(),
    platform: process.platform,
    arch: process.arch,
    osRelease: process.getSystemInfo?.() ?? '',
    timezone: 'Asia/Shanghai',
    locale: 'en-US',
    dpr: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    fixedTime: FIXED_TIME.toISOString(),
    viewport: '390x844 / 1024x900',
  }
}

export function osSummary() {
  return `${process.platform} ${process.arch} node ${process.version}`
}

const STABLE_CSS = '*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}input,textarea,[contenteditable]{caret-color:transparent!important}'

/**
 * Open one deterministic context/page. All non-local requests are blocked and recorded.
 * `mock` is optional async ({ context, page, state }) => void installed before navigation.
 */
export async function openPage(browser, { viewport, mock, baseUrl } = {}) {
  const context = await browser.newContext({ ...BROWSER_CONTEXT, viewport })
  const blocked = []
  await context.route('**/*', async route => {
    const req = route.request()
    const url = req.url()
    let local = false
    try {
      const u = new URL(url)
      local = ['127.0.0.1', 'localhost', '::1'].includes(u.hostname)
    } catch {}
    if (!local) {
      blocked.push({ url, reason: 'non-local request blocked' })
      await route.abort('blockedbyclient')
      return
    }
    await route.continue()
  })
  const page = await context.newPage()
  const consoleErrors = []
  const pageErrors = []
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  page.on('pageerror', error => pageErrors.push(String(error?.message ?? error)))
  if (baseUrl) await page.goto(baseUrl, { waitUntil: 'domcontentloaded' })
  await page.clock.setFixedTime(FIXED_TIME)
  if (mock) await mock({ context, page })
  return { context, page, blocked, consoleErrors, pageErrors }
}

export async function settle(page) {
  await page.evaluate(async () => {
    try { await document.fonts.ready } catch {}
    for (const image of document.querySelectorAll('img[loading="lazy"]')) image.loading = 'eager'
    await Promise.all([...document.images].map(img => img.complete ? null : new Promise(resolve => {
      img.addEventListener('load', resolve, { once: true })
      img.addEventListener('error', resolve, { once: true })
      setTimeout(resolve, 1500)
    })))
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  await page.addStyleTag({ content: STABLE_CSS })
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

export async function screenshot(page, file, { fullPage = false } = {}) {
  mkdirSync(dirname(file), { recursive: true })
  await settle(page)
  await page.screenshot({ path: file, fullPage, animations: 'disabled', caret: 'hide' })
}

const DEFAULT_PROPS = [
  'display', 'position', 'color', 'backgroundColor', 'fontFamily', 'fontSize', 'fontWeight', 'fontStyle',
  'lineHeight', 'letterSpacing', 'textTransform', 'textAlign', 'textDecorationLine', 'textDecorationStyle',
  'textDecorationThickness', 'textUnderlineOffset', 'fontVariantNumeric', 'whiteSpace', 'overflowWrap',
  'wordBreak', 'textWrap', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop',
  'marginRight', 'marginBottom', 'marginLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth',
  'borderLeftWidth', 'borderTopStyle', 'borderBottomStyle', 'borderTopColor', 'borderBottomColor', 'borderRadius',
  'outlineWidth', 'outlineStyle', 'outlineColor', 'outlineOffset', 'gap', 'rowGap', 'columnGap',
  'gridTemplateColumns', 'justifyContent', 'alignItems', 'flexWrap', 'flexDirection', 'opacity', 'zIndex',
  'boxShadow', 'minHeight', 'maxWidth', 'width', 'height',
]

/** Measure accessible, deterministic computed styles/geometry for named selectors. */
export async function measure(page, specs) {
  const out = {}
  for (const spec of specs) {
    const selectors = Array.isArray(spec.selector) ? spec.selector : [spec.selector]
    const index = spec.index ?? 0
    const props = spec.props ?? DEFAULT_PROPS
    let result = null
    for (const selector of selectors) {
      result = await page.evaluate(({ selector, index, props, all, textOnly }) => {
        let nodes
        try { nodes = [...document.querySelectorAll(selector)] } catch { return null }
        if (all) {
          if (!nodes.length) return null
          return {
            count: nodes.length,
            items: nodes.map(el => ({
              text: (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 200),
              lang: el.getAttribute('lang') ?? '',
              rect: textOnly ? undefined : (() => { const r = el.getBoundingClientRect(); return { x: +r.x.toFixed(2), y: +r.y.toFixed(2), width: +r.width.toFixed(2), height: +r.height.toFixed(2) } })(),
            })),
          }
        }
        const el = nodes[index]
        if (!el) return null
        const style = getComputedStyle(el)
        const rect = el.getBoundingClientRect()
        const computed = {}
        for (const prop of props) computed[prop] = style[prop]
        return {
          text: (el.innerText ?? el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 400),
          rect: { x: +rect.x.toFixed(2), y: +rect.y.toFixed(2), width: +rect.width.toFixed(2), height: +rect.height.toFixed(2) },
          styles: computed,
          attrs: Object.fromEntries([...el.attributes].filter(a => ['role', 'aria-label', 'aria-pressed', 'aria-expanded', 'aria-current', 'type', 'href', 'lang', 'open', 'tabindex'].includes(a.name)).map(a => [a.name, a.value])),
          overflow: { scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight },
        }
      }, { selector, index, props, all: !!spec.all, textOnly: !!spec.textOnly })
      if (result) break
    }
    out[spec.key] = result
  }
  return out
}

export async function pageMetrics(page) {
  return page.evaluate(() => ({
    title: document.title,
    url: location.pathname + location.search + location.hash,
    doc: { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, scrollHeight: document.documentElement.scrollHeight, innerWidth, innerHeight },
    fonts: [...new Set([...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight))].sort(),
  }))
}
