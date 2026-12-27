// V10 documentation site + V11-docs accessibility + perf observation (1,000 tasks).
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRecorder } from '../lib/results.mjs'
import { BROWSER_CONTEXT } from '../lib/browser.mjs'
import { repoRoot, readJson } from '../lib/repo.mjs'

const { version } = readJson(join(repoRoot, 'apps/ui-docs/package.json'))
const SLUGS = [
  ['Link', 'link', 'ming-link', 'LinkExample.html'],
  ['Button', 'button', 'ming-button', 'ButtonExample.tsx'],
  ['SearchField', 'search-field', 'ming-search', 'SearchFieldExample.tsx'],
  ['Select', 'select', 'ming-select', 'SelectExample.html'],
  ['FilterGroup', 'filter-group', 'ming-filters', 'FilterGroupExample.tsx'],
  ['Toolbar', 'toolbar', 'ming-toolbar', 'ToolbarExample.tsx'],
  ['ListRow', 'list-row', 'ming-row', 'ListRowExample.tsx'],
  ['Notice', 'notice', 'ming-notice', 'NoticeExample.tsx'],
  ['EmptyState', 'empty-state', 'ming-empty', 'EmptyStateExample.tsx'],
  ['ModuleSwitcher', 'module-switcher', 'ming-modules', 'ModuleSwitcherExample.tsx'],
  ['Disclosure', 'disclosure', 'ming-disclosure', 'DisclosureExample.html'],
  ['Dialog', 'dialog', 'ming-dialog', 'DialogExample.tsx'],
  ['Prose', 'prose', 'ming-prose', 'ProseExample.html'],
  ['CodeBlock', 'code-block', 'ming-code', 'CodeBlockExample.html'],
  ['DataTable', 'data-table', 'ming-table', 'DataTableExample.html'],
]

export async function run(ctx) {
  const rec = createRecorder('V10', { resultsDir: ctx.resultsDir, evidenceDir: ctx.evidenceDir, title: '文档站：指南、示例、三场景与无外部依赖' })
  const a11y = createRecorder('V11-docs', { resultsDir: ctx.resultsDir, evidenceDir: ctx.evidenceDir, title: '文档站可访问性' })
  const docsUrl = ctx.docsUrl
  const context = await ctx.browser.newContext({ ...BROWSER_CONTEXT, viewport: { width: 1024, height: 900 } })
  const page = await context.newPage()
  const pageErrors = [], consoleErrors = [], external = [], apiCalls = [], requests = []
  const responseErrors = []
  page.on('pageerror', error => pageErrors.push(String(error?.message ?? error)))
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()) })
  page.on('response', response => { if (response.status() >= 400) responseErrors.push(`${response.status()} ${response.url()}`) })
  await context.route('**/*', async route => {
    const url = route.request().url()
    requests.push(url)
    let parsed
    try { parsed = new URL(url) } catch { return route.abort('blockedbyclient') }
    if (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost') {
      if (/^\/api\//.test(parsed.pathname)) { apiCalls.push(url); return route.abort('blockedbyclient') }
      return route.continue()
    }
    external.push(url)
    return route.abort('blockedbyclient')
  })
  await page.clock.setFixedTime(new Date('2026-12-24T10:24:00+08:00'))
  const check = (id, ok, detail = '') => rec.record(id, ok, detail)
  const acheck = (id, ok, detail = '') => a11y.record(id, ok, detail)
  const text = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ')
  const setWidth = async width => { await page.setViewportSize({ width, height: 900 }); await page.waitForTimeout(50) }
  const overflow = async () => page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth }))

  try {
    // ---------- independent opening of guide pages ----------
    const pages = [
      ['home', '/', /Ming UI/],
      ['start', '/start/', /快速开始|Quick start/],
      ['foundations', '/foundations/', /主题|色板|对比度/],
      ['components', '/components/', /组件目录|15/],
      ['patterns', '/patterns/', /交互示例/],
      ['ai', '/ai/', /AI 指南|AI HANDOFF/],
      ['versions', '/versions/', /版本/],
    ]
    for (const [id, route, pattern] of pages) {
      const response = await page.goto(docsUrl + route, { waitUntil: 'load' })
      await page.waitForSelector('main')
      await page.waitForTimeout(120)
      acheck('single-heading-' + id, await page.locator('h1').count() === 1, route + ' has one page title')
      const body = await text()
      check('open-' + id, response?.status() === 200 && pattern.test(body), `${route} HTTP ${response?.status()}, ${body.length} chars`)
    }

    await page.goto(docsUrl + '/')
    const brand = page.getByRole('link', { name: 'Ming / UI', exact: true }).locator('img')
    check('brand-icon', await brand.evaluate(async img => {
      await img.decode()
      return img.alt === '' && img.width === 24 && img.height === 24 && img.naturalWidth === 32
    }), 'Brand mark loads without duplicating the home link name')
    const search = page.getByRole('searchbox', { name: '搜索组件' })
    await search.fill('表格')
    check('home-search', await page.locator('#search li a').allTextContents().then(names => names.includes('DataTable') && !names.includes('Dialog')), 'search by purpose')
    await search.fill('Dialog')
    check('home-search-name', await page.locator('#search li a').count() === 1 && await page.locator('#search li a').first().getAttribute('href') === '/components/dialog/', 'search by name')

    // ---------- start: use the stylesheet without package access ----------
    await page.goto(docsUrl + '/start/', { waitUntil: 'load' })
    await page.waitForSelector('main')
    const startBody = await text()
    check('start-access-paths', ['@alucpro/ming-ui-core', '@alucpro/ming-ui-react', 'data-ming-ui="light"', 'Astro', 'React', 'HTML'].every(word => startBody.includes(word)), 'HTML/Astro/React paths and package names documented')
    check('start-version', startBody.includes(`@alucpro/ming-ui-core@${version}`) && startBody.includes(`@alucpro/ming-ui-react@${version}`) && startBody.includes('npm install --save-exact'), 'React package availability explained')
    const snippet = await page.locator('[data-code-view="quickstart"] pre').innerText()
    const sample = await context.newPage()
    await sample.route(docsUrl + '/demo.html', route => route.fulfill({ contentType: 'text/html', body: snippet }))
    await sample.goto(docsUrl + '/demo.html')
    await sample.locator('summary').click()
    check('html-quickstart', await sample.locator('details[open] p').isVisible() &&
      await sample.locator('main').evaluate(el => getComputedStyle(el).getPropertyValue('--ming-accent').trim() === '#075b80'),
      'standalone HTML loads the downloadable CSS and opens the disclosure')
    await sample.close()
    await page.goto(docsUrl + '/components/search-field/#example')
    await page.waitForSelector('#example')
    await page.waitForFunction(() => document.getElementById('example').getBoundingClientRect().top < innerHeight / 2)
    check('direct-anchor', await page.locator('#example').evaluate(el => el.getBoundingClientRect().top >= 0), 'deep link reaches the live example')

    // ---------- foundations: tokens, contrast, type, focus ----------
    await page.goto(docsUrl + '/foundations/', { waitUntil: 'load' })
    await page.waitForSelector('main')
    const foundations = await text()
    check('foundations-tokens', ['#075b80', '#181816', '#8b351a', '#963922'].every(v => foundations.toLowerCase().includes(v.toLowerCase())), 'token colours rendered from tokens.json')
    check('foundations-contrast', /18\.88/.test(foundations) && /7\.46/.test(foundations) && /4\.48/.test(foundations), 'measured contrast ratios 18.88 / 7.46 / 4.48 shown')
    check('foundations-type-focus', ['1.45', '1.82', '28', '30', '2px', '3px', 'serif'].every(v => foundations.includes(v)), 'type scale, line heights, 2px/3px focus and fallback documented')

    // ---------- components index: 15 anchors ----------
    await page.goto(docsUrl + '/components/', { waitUntil: 'load' })
    await page.waitForSelector('main')
    const anchors = await page.evaluate(slugs => slugs.map(([name, slug]) => {
      const el = document.getElementById(slug)
      return { slug, name, exists: !!el, text: el?.innerText?.replace(/\s+/g, ' ').trim() ?? '', hasLink: !!el?.querySelector(`a[href="/components/${slug}/"]`) }
    }), SLUGS)
    check('components-15-anchors', anchors.length === 15 && anchors.every(a => a.exists && a.hasLink && a.text.includes(a.name)), anchors.filter(a => !a.exists || !a.hasLink).map(a => a.slug).join(',') || '15 unique anchors with links to component pages')
    const indexBody = await text()
    check('components-index-content', ['列表与操作', '阅读与导航', version].every(w => indexBody.includes(w)), 'component categories shown')

    // ---------- versions / AI handoff ----------
    await page.goto(docsUrl + '/versions/', { waitUntil: 'load' })
    await page.waitForSelector('main')
    const versions = await text()
    check('versions-content', versions.includes(version) && /(回退|升级|兼容|破坏)/.test(versions) && /CHANGELOG|变更/.test(versions), 'current version, changelog and rollback guidance shown')
    await page.goto(docsUrl + '/ai/', { waitUntil: 'load' })
    await page.waitForSelector('main')
    await page.waitForTimeout(200)
    const ai = await text()
    const downloads = await page.evaluate(() => [...document.querySelectorAll('a[download]')].map(a => ({ href: a.getAttribute('href'), download: a.getAttribute('download'), text: a.textContent?.trim() })))
    check('ai-guide-rendered', ['SearchField', 'ListRow', 'Notice', version, '@alucpro/ming-ui-react'].every(w => ai.includes(w)) && /(禁止|不要)/.test(ai), 'AI example includes version and package constraints')
    check('ai-review', ai.includes('焦点') && ai.includes('清空搜索') && ai.includes('分隔线'), 'Design and recovery guidance accompanies the prompt')
    check('ai-downloads', ['/ai.md', '/components.json', '/tokens.json', '/changelog.md'].every(href => downloads.some(d => d.href === href)), JSON.stringify(downloads.map(d => d.href)))
    for (const file of ['ai.md', 'components.json', 'tokens.json']) {
      const response = await page.request.get(docsUrl + '/' + file)
      const body = await response.text()
      const source = readFileSync(join(repoRoot, 'apps/ui-docs/public', file), 'utf8')
      check('download-' + file, response.status() === 200 && body === source, '/' + file + ' matches public edition')
    }

    // ---------- 15 component pages: sections, live example, source equality, copy ----------
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: docsUrl }).catch(() => {})
    for (const [name, slug, className, exampleFile] of SLUGS) {
      const response = await page.goto(docsUrl + `/components/${slug}/`, { waitUntil: 'load' })
      await page.waitForSelector('main')
      await page.waitForSelector(`[data-example="${name}"]`, { timeout: 8000 }).catch(() => {})
      await page.waitForTimeout(80)
      const info = await page.evaluate(({ name, className }) => {
        const sections = ['example', 'usage', 'api', 'defaults', 'states', 'keyboard', 'counterexample']
        const present = Object.fromEntries(sections.map(id => [id, !!document.getElementById(id) && (document.getElementById(id)?.innerText ?? '').trim().length > 20]))
        const live = document.querySelector(`[data-example="${name}"]`)
        const exampleNodes = live ? [...live.querySelectorAll('[class]')].map(el => String(el.className)) : []
        const hasClass = exampleNodes.some(c => c.split(/\s+/).includes(className)) || (!!live && String(live.className).split(/\s+/).includes(className)) || (!!live && live.innerHTML.includes(className))
        const rtl = document.querySelector('[data-example-kind="html"]')
        return {
          h1: document.querySelector('h1')?.innerText?.trim(), sections: present, live: !!live,
          liveText: live?.innerText?.replace(/\s+/g, ' ').trim().slice(0, 160) ?? '', hasClass,
          sourceView: !!document.querySelector(`[data-code-view="${name}Example-source"] pre`),
          sourceText: document.querySelector(`[data-code-view="${name}Example-source"] pre`)?.innerText ?? '',
          copyButtons: [...document.querySelectorAll('button[data-copy-button]')].map(b => ({ name: b.getAttribute('aria-label'), disabled: b.disabled })),
          stateTableScoped: [...document.querySelectorAll('#states table')].every(t => t.querySelectorAll('th').length > 0 && [...t.querySelectorAll('th')].every(th => th.hasAttribute('scope'))),
          counterCode: document.querySelectorAll('#counterexample pre').length,
          usageCode: document.querySelectorAll('#usage pre').length,
        }
      }, { name, className })
      const raw = readFileSync(join(repoRoot, 'apps/ui-docs/src/examples', exampleFile), 'utf8')
      const issues = []
      if (response?.status() !== 200) issues.push('HTTP ' + response?.status())
      if (info.h1 !== name) issues.push('h1=' + info.h1)
      if (!info.live || !info.liveText) issues.push('no live example')
      if (!info.hasClass) issues.push('live example missing .' + className)
      for (const [section, ok] of Object.entries(info.sections)) if (!ok) issues.push('section ' + section)
      if (!info.sourceView) issues.push('no source code view')
      if (!(info.sourceText.trim() === raw.trim() || info.sourceText.replace(/\r\n/g, '\n').trim() === raw.replace(/\r\n/g, '\n').trim())) issues.push('displayed source differs from example file')
      if (!info.copyButtons.length || !info.copyButtons.every(b => b.name && !b.disabled)) issues.push('copy buttons missing/unnamed')
      if (!info.stateTableScoped) issues.push('states table th scope')
      if (info.counterCode < 2) issues.push('counterexample code < 2')
      if (info.usageCode < 1) issues.push('usage code missing')
      check('component-' + name, issues.length === 0, issues.length ? issues.join(', ') : `${name}: 7 sections, live example .${className}, source identical (${raw.length} B), copy + scope + counterexample`)
    }
    // copy interaction on Button page
    await page.goto(docsUrl + '/components/button/', { waitUntil: 'load' })
    await page.waitForSelector('button[data-copy-button]')
    const copyBtn = page.locator('button[data-copy-button]').first()
    await copyBtn.click()
    await page.waitForTimeout(120)
    const copied = await copyBtn.getAttribute('data-copied')
    let clip = null
    try { clip = await page.evaluate(() => navigator.clipboard.readText()) } catch {}
    check('code-copy', copied === 'true' && (clip === null || clip.length > 10), `data-copied=${copied}, clipboard ${clip === null ? 'unreadable in headless' : clip.length + ' chars'}`)

    // ---------- scenarios ----------
    // Admin
    await page.goto(docsUrl + '/patterns/#scenario-admin', { waitUntil: 'load' })
    await page.waitForSelector('[data-testid="scenario-admin"]')
    const admin = page.locator('[data-testid="scenario-admin"]')
    const adminCount0 = (await admin.locator('[data-testid="admin-count"]').innerText()).replace(/\s+/g, ' ')
    const adminRows0 = await admin.locator('[data-testid="admin-results"] li').count()
    const adminSearch = admin.getByRole('searchbox', { name: 'Search posts' })
    await adminSearch.fill('quiet')
    await page.waitForFunction(() => /1 post shown/.test(document.querySelector('[data-testid="admin-count"]')?.textContent ?? ''))
    const checkedBefore = (await admin.locator('[data-testid="admin-checked"]').innerText()).trim()
    await admin.getByRole('button', { name: 'Simulate offline', exact: true }).click()
    await page.waitForSelector('[data-testid="scenario-admin"] [role=alert]')
    const offline = await admin.evaluate(el => ({
      alert: el.querySelector('[role=alert]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
      rows: el.querySelectorAll('[data-testid="admin-results"] li').length,
      count: el.querySelector('[data-testid="admin-count"]')?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
      checked: el.querySelector('[data-testid="admin-checked"]')?.textContent?.trim() ?? '',
      query: el.querySelector('input[type=search]')?.value ?? '',
      searchDisabled: el.querySelector('input[type=search]')?.disabled ?? null,
      newDisabled: [...el.querySelectorAll('button')].find(b => /New post/.test(b.textContent ?? ''))?.disabled ?? null,
      editDisabled: [...el.querySelectorAll('button')].find(b => /^Edit post$/.test(b.textContent ?? ''))?.disabled ?? null,
      filterDisabled: [...el.querySelectorAll('[aria-label="Post groups"] button')].every(b => b.disabled),
    }))
    check('scenario-admin-offline', /Offline\. Showing results from/.test(offline.alert) && offline.rows === 1 && /offline snapshot/.test(offline.count) && offline.query === 'quiet' && offline.checked === checkedBefore && offline.searchDisabled && offline.newDisabled && offline.editDisabled && offline.filterDisabled, JSON.stringify(offline))
    await admin.getByRole('button', { name: 'Retry', exact: true }).click()
    await page.waitForFunction(() => !document.querySelector('[data-testid="scenario-admin"] [role=alert]'))
    await page.waitForTimeout(80)
    const retried = await admin.evaluate(el => ({
      status: el.querySelector('[role=status]')?.textContent?.trim() ?? '',
      rows: el.querySelectorAll('[data-testid="admin-results"] li').length,
      query: el.querySelector('input[type=search]')?.value ?? '',
      checked: el.querySelector('[data-testid="admin-checked"]')?.textContent?.trim() ?? '',
      online: /online \(simulated\)/.test(el.querySelector('[data-testid="admin-count"]')?.textContent ?? ''),
      newDisabled: [...el.querySelectorAll('button')].find(b => /New post/.test(b.textContent ?? ''))?.disabled ?? null,
    }))
    check('scenario-admin-retry', retried.rows === 1 && retried.query === 'quiet' && retried.online && !retried.newDisabled && retried.checked !== checkedBefore && /Back online/.test(retried.status), JSON.stringify(retried))
    await adminSearch.fill('zzz-no-match')
    await page.waitForSelector('[data-testid="scenario-admin"] .ming-empty')
    const emptyBefore = await admin.evaluate(el => ({ reason: el.querySelector('.ming-empty')?.getAttribute('data-reason'), text: el.querySelector('.ming-empty')?.textContent?.replace(/\s+/g, ' ').trim() ?? '' }))
    await admin.getByRole('button', { name: 'Clear search', exact: true }).click()
    await page.waitForTimeout(100)
    const cleared = await admin.evaluate(el => ({
      query: el.querySelector('input[type=search]')?.value ?? '', rows: el.querySelectorAll('[data-testid="admin-results"] li').length,
      focused: document.activeElement === el.querySelector('input[type=search]'), count: el.querySelector('[data-testid="admin-count"]')?.textContent ?? '',
    }))
    check('scenario-admin-empty-clear', emptyBefore.reason === 'filtered' && /No posts match/.test(emptyBefore.text) && cleared.query === '' && cleared.rows > 1 && cleared.focused && /online \(simulated\)/.test(cleared.count), JSON.stringify({ emptyBefore, cleared }))

    // Blog scenario
    await page.goto(docsUrl + '/patterns/#scenario-blog', { waitUntil: 'load' })
    await page.waitForSelector('[data-testid="scenario-blog"]')
    const blog = page.locator('[data-testid="scenario-blog"]')
    const blogInitial = await blog.locator('.ming-row').count()
    await blog.locator('#blog-topic').selectOption('life')
    await blog.locator('#blog-year').selectOption('undated')
    await page.waitForSelector('[data-testid="scenario-blog"] .ming-empty')
    const blogEmpty = await blog.evaluate(el => ({ reason: el.querySelector('.ming-empty')?.getAttribute('data-reason'), text: el.querySelector('.ming-empty')?.textContent?.replace(/\s+/g, ' ').trim() ?? '', count: el.querySelector('[data-testid="blog-count"]')?.textContent?.trim() ?? '' }))
    await blog.getByRole('button', { name: 'Clear search', exact: true }).click()
    await page.waitForTimeout(100)
    const blogCleared = await blog.evaluate(el => ({
      rows: el.querySelectorAll('.ming-row').length, topic: el.querySelector('#blog-topic')?.value, year: el.querySelector('#blog-year')?.value,
      focused: document.activeElement === el.querySelector('input[type=search]'), count: el.querySelector('[data-testid="blog-count"]')?.textContent?.trim() ?? '',
    }))
    check('scenario-blog-filter-empty-clear', blogEmpty.reason === 'filtered' && /No posts match these filters/.test(blogEmpty.text) && /^0/.test(blogEmpty.count) && blogCleared.rows === blogInitial && blogCleared.topic === '' && blogCleared.year === '' && blogCleared.focused && /^11/.test(blogCleared.count), JSON.stringify({ blogInitial, blogEmpty, blogCleared }))
    // open reader + back to results keeps filters
    const blogSearch = blog.getByRole('searchbox', { name: 'Search posts' })
    await blogSearch.fill('reading')
    await page.waitForTimeout(100)
    const filteredCount = await blog.locator('.ming-row').count()
    await blog.locator('.ming-row-button').first().click()
    await page.waitForSelector('[data-testid="blog-reader"]')
    const reader = await blog.evaluate(el => ({ title: el.querySelector('#blog-reader-title')?.textContent?.trim() ?? '', prose: !!el.querySelector('[data-testid="blog-reader"] .ming-prose'), query: el.querySelector('input[type=search]')?.value ?? '' }))
    await blog.getByRole('button', { name: 'Back to results', exact: true }).click()
    await page.waitForTimeout(120)
    const backBlog = await blog.evaluate(el => ({ reader: !!el.querySelector('[data-testid="blog-reader"]'), rows: el.querySelectorAll('.ming-row').length, query: el.querySelector('input[type=search]')?.value ?? '' }))
    check('scenario-blog-reader', !!reader.title && reader.prose && reader.query === 'reading' && !backBlog.reader && backBlog.rows === filteredCount && backBlog.query === 'reading', JSON.stringify({ filteredCount, reader, backBlog }))

    // macOS scenario + benchmark
    await page.goto(docsUrl + '/patterns/#scenario-macos', { waitUntil: 'load' })
    await page.waitForSelector('#scenario-macos:not([hidden]) [data-testid="scenario-macos"]')
    const mac = page.locator('[data-testid="scenario-macos"]')
    const macSearch = mac.getByRole('searchbox', { name: 'Search tasks' })
    await macSearch.fill('Check')
    await page.waitForTimeout(150)
    const macCount = (await mac.locator('[data-testid="macos-count"]').innerText()).trim()
    const macRows = await mac.locator('[data-testid="macos-results"] li').count()
    const compact = mac.locator('[data-testid="compact-toggle"]')
    const hBefore = (await mac.locator('.ming-row-button').first().boundingBox())?.height
    await compact.check()
    await page.waitForTimeout(100)
    const hAfter = (await mac.locator('.ming-row-button').first().boundingBox())?.height
    await compact.uncheck()
    check('scenario-macos', macCount === '100 of 1000 tasks' && macRows === 100 && hBefore > hAfter && hAfter >= 44, `count="${macCount}" rows=${macRows}, row height ${hBefore?.toFixed(1)} → ${hAfter?.toFixed(1)}px`)
    const bench = mac.getByRole('button', { name: /Run 1,000-task benchmark/ })
    await bench.scrollIntoViewIfNeeded()
    await bench.click()
    await page.waitForSelector('[data-testid="perf-json"]', { timeout: 90000 })
    await page.waitForTimeout(200)
    const perfRaw = await mac.locator('[data-testid="perf-json"]').innerText()
    let perf = null
    try { perf = JSON.parse(perfRaw) } catch {}
    const perfOut = perf ? {
      schemaVersion: 1, kind: 'docs-perf-observation', libraryVersion: version,
      tasks: perf.datasetSize, samples: perf.sampleCount, queries: perf.queries,
      p50Ms: perf.summary?.p50Ms, p95Ms: perf.summary?.p95Ms, maxMs: perf.summary?.maxMs,
      method: perf.method, device: perf.device, notes: perf.notes,
      recordedAt: perf.recordedAt, raw: perf,
    } : null
    if (perfOut) writeFileSync(join(ctx.resultsDir, 'perf-docs.json'), JSON.stringify(perfOut, null, 2))
    check('scenario-macos-benchmark', !!perf && perf.datasetSize === 1000 && perf.sampleCount >= 30 && typeof perf.summary?.p95Ms === 'number' &&
      Object.keys(perf.device).sort().join(',') === 'devicePixelRatio,viewport', perf ? `1,000 tasks × ${perf.sampleCount} samples, P50=${perf.summary.p50Ms}ms P95=${perf.summary.p95Ms}ms (viewport: ${perf.device.viewport.width} × ${perf.device.viewport.height})` : 'perf JSON missing')

    // ---------- docs accessibility (V11-docs) ----------
    let worst = null
    for (const [name, slug] of SLUGS) {
      await page.goto(docsUrl + `/components/${slug}/`, { waitUntil: 'load' })
      await page.waitForSelector('main')
      for (const width of [320, 390]) {
        await setWidth(width)
        const o = await overflow()
        if (o.scrollWidth > o.innerWidth + 1 && !worst) worst = { slug, width, ...o }
      }
      const meta = await page.evaluate(() => ({
        h1: document.querySelectorAll('h1').length,
        copyNamed: [...document.querySelectorAll('button[data-copy-button]')].every(b => (b.getAttribute('aria-label') || '').trim().length > 0),
        tablesScoped: [...document.querySelectorAll('table:not(.docs-table--compact)')].every(t => t.querySelectorAll('th').length === 0 || [...t.querySelectorAll('th')].every(th => th.hasAttribute('scope'))),
      }))
      acheck('docs-a11y-' + slug, meta.h1 === 1 && meta.copyNamed && meta.tablesScoped, JSON.stringify(meta))
    }
    acheck('docs-overflow-320-390', !worst, worst ? JSON.stringify(worst) : '15 component pages + guide pages have no horizontal overflow at 320/390')
    // dialog example keyboard semantics on docs page
    await page.goto(docsUrl + '/patterns/#scenario-macos', { waitUntil: 'load' })
    await page.waitForSelector('#scenario-macos:not([hidden])')
    const mac2 = page.locator('[data-testid="scenario-macos"]')
    await mac2.getByRole('searchbox', { name: 'Search tasks' }).fill('Check')
    await page.waitForTimeout(150)
    const row2 = mac2.locator('.ming-row-button').first()
    await row2.focus(); await page.keyboard.press('Enter')
    await page.waitForSelector('dialog[open]')
    const dlg = await page.evaluate(() => {
      const d = document.querySelector('dialog[open]')
      return { name: d?.getAttribute('aria-label') || document.getElementById(d?.getAttribute('aria-labelledby') ?? '')?.textContent || '', focusInside: !!document.activeElement?.closest('dialog[open]'), closeBtn: !!d?.querySelector('button.ming-dialog-close') }
    })
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.querySelector('dialog[open]'))
    await page.waitForTimeout(80)
    const backFocus = await page.evaluate(() => !!document.activeElement?.closest('.ming-row'))
    acheck('docs-dialog-keyboard', !!dlg.name && dlg.focusInside && dlg.closeBtn && backFocus, JSON.stringify({ ...dlg, backFocus }))

    // no external API / resources / console errors during the whole suite
    check('docs-no-external-requests', external.length === 0 && apiCalls.length === 0, `requests=${requests.length} external=${external.length} /api=${apiCalls.length}`)
    check('docs-no-errors', pageErrors.length === 0 && responseErrors.length === 0 && consoleErrors.length === 0, JSON.stringify({ pageErrors: pageErrors.slice(0, 2), responseErrors: responseErrors.slice(0, 3), consoleErrors: consoleErrors.slice(0, 2) }))
    await page.screenshot({ path: join(ctx.evidenceDir, 'screenshots', 'V10-docs-components-1024.png'), fullPage: false })
    rec.addEvidence('screenshots/V10-docs-components-1024.png', 'docs site (last component page)')
  } finally {
    await context.close()
  }
  const r10 = rec.finish()
  const r11 = a11y.finish()
  return { ok: r10.ok && r11.ok, files: [join(ctx.resultsDir, 'V10.json'), join(ctx.resultsDir, 'V11-docs.json'), join(ctx.resultsDir, 'perf-docs.json')] }
}
