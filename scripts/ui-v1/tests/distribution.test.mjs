// Verify the actual release archives in a standalone application.
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRecorder } from '../lib/results.mjs'
import { BROWSER_CONTEXT } from '../lib/browser.mjs'
import { readJson } from '../lib/repo.mjs'
import { serveDir } from '../lib/servers.mjs'

function walk(dir, filter = () => true) {
  const out = []
  if (!existsSync(dir)) return out
  const visit = current => {
    for (const name of readdirSync(current).sort()) {
      const full = join(current, name)
      const st = statSync(full)
      if (st.isDirectory()) visit(full)
      else if (st.isFile() && filter(full)) out.push(full)
    }
  }
  visit(dir)
  return out
}
export async function run(ctx) {
  const rec = createRecorder('V12', { resultsDir: ctx.resultsDir, evidenceDir: ctx.evidenceDir, title: '分发准备与空白消费者' })
  const root = ctx.repoRoot

  const work = join(root, '.local/ui-v1/work/consumer')
  rmSync(work, { recursive: true, force: true })

  const appDir = join(work, 'app')
  cpSync(join(root, 'examples/task-board'), appDir, { recursive: true, filter: path => !/\/(node_modules|vendor|dist)$/.test(path) })
  for (const name of ['ui-core', 'ui-react']) {
    const spec = readJson(join(appDir, 'package.json')).dependencies['@alucpro/ming-' + name]
    const file = spec.slice('file:vendor/'.length)
    cpSync(join(root, 'artifacts', file), join(appDir, 'vendor', file))
  }
  // Isolate pnpm from the parent workspace. Seed registry dependencies from the tested lock.
  writeFileSync(join(work, 'pnpm-workspace.yaml'), 'packages: [app]\n')
  const lock = readFileSync(join(root, 'pnpm-lock.yaml'), 'utf8')
  writeFileSync(join(work, 'pnpm-lock.yaml'), lock.replace('  apps/ui-docs:', '  app:'))
  const pnpm = args => execFileSync('pnpm', args, { cwd: work, stdio: 'inherit' })
  pnpm(['install', '--offline', '--no-frozen-lockfile'])
  pnpm(['install', '--offline', '--frozen-lockfile'])
  for (const name of ['ui-core', 'ui-react']) {
    const linked = realpathSync(join(appDir, 'node_modules/@alucpro', 'ming-' + name))
    rec.record('installed-' + name, linked.startsWith(realpathSync(work) + '/'), 'installed inside consumer')
  }
  pnpm(['--filter', 'task-board-demo', 'build'])
  execFileSync(process.execPath, ['--input-type=module', '-e', "import { Button, Dialog } from '@alucpro/ming-ui-react'; if (!Button || !Dialog) process.exit(1)"], { cwd: appDir })
  const appSource = readFileSync(join(appDir, 'src/main.tsx'), 'utf8')
  const appVite = readFileSync(join(appDir, 'vite.config.ts'), 'utf8')
  rec.record('consumer-no-source-aliases', !/alias\s*[:=]/.test(appVite) && !/packages\/ui|repoRoot|\.\.\/\.\.\/\.\./.test(appSource + appVite), 'no alias to src, no relative path to the source workspace')
  rec.record('consumer-uses-package-names', /from '@alucpro\/ming-ui-react'/.test(appSource) && /@alucpro\/ming-ui-core\/theme\.css/.test(appSource) && /@alucpro\/ming-ui-core\/controls\.css/.test(appSource), 'imports only exported package entry points')
  rec.record('consumer-app-has-no-colors', !/#[0-9a-fA-F]{3,8}|rgb\(|hsl\(/.test(readFileSync(join(appDir, 'src/app.css'), 'utf8') + appSource), 'app source/CSS declares no theme colors')
  const consumerDist = join(appDir, 'dist')
  const cssFiles = walk(consumerDist, f => f.endsWith('.css'))
  const jsFiles = walk(consumerDist, f => f.endsWith('.js'))
  const css = cssFiles.map(f => readFileSync(f, 'utf8')).join('\n')
  const js = jsFiles.map(f => readFileSync(f, 'utf8')).join('\n')
  rec.record('consumer-build', existsSync(join(consumerDist, 'index.html')) && jsFiles.length > 0, `${jsFiles.length} JS + ${cssFiles.length} CSS files built`)
  rec.record('consumer-styles-from-package', /--ming-accent\s*:\s*#075b80/i.test(css) && /\.ming-button/.test(css) && /\.ming-search/.test(css) && /\.ming-prose/.test(css), `built CSS ${css.length} B includes theme tokens and control classes`)
  rec.record('consumer-no-font-binaries', !/@font-face/.test(css) && walk(consumerDist, f => /\.(woff2?|ttf|otf)$/.test(f)).length === 0, 'no font binaries in consumer build')
  const consumerPnpm = join(work, 'node_modules/.pnpm')
  const reactDirs = existsSync(consumerPnpm) ? readdirSync(consumerPnpm).filter(name => /^react@/.test(name)) : []
  rec.record('consumer-single-react', reactDirs.length === 1, `react packages in consumer store: ${reactDirs.join(', ')}`)
  // run the built app with Playwright
  const server = await serveDir(consumerDist, { name: 'consumer' })
  const context = await ctx.browser.newContext({ ...BROWSER_CONTEXT, viewport: { width: 1024, height: 900 } })
  const page = await context.newPage()
  const blocked = []
  await context.route('**/*', async route => {
    const url = route.request().url()
    if (/^http:\/\/(127\.0\.0\.1|localhost):/.test(url)) return route.continue()
    blocked.push(url)
    return route.abort('blockedbyclient')
  })
  const pageErrors = []
  page.on('pageerror', error => pageErrors.push(String(error)))
  try {
    await page.goto(server.url + '/', { waitUntil: 'load' })
    await page.waitForSelector('#tasks li')
    rec.record('consumer-rows', (await page.locator('#tasks li').count()) === 6, `${await page.locator('#tasks li').count()} task rows rendered through ListRow`)
    const style = await page.evaluate(() => {
      const s = getComputedStyle(document.documentElement)
      const button = document.querySelector('.ming-button--primary')
      const search = document.querySelector('.ming-search')
      return {
        accent: s.getPropertyValue('--ming-accent').trim(),
        buttonBg: button ? getComputedStyle(button).backgroundColor : '',
        buttonColor: button ? getComputedStyle(button).color : '',
        searchType: search?.getAttribute('type'),
        searchLabel: search?.getAttribute('aria-label'),
        searchFont: search ? getComputedStyle(search).fontSize : '',
        bodyFont: getComputedStyle(document.body).fontFamily,
      }
    })
    rec.record('consumer-theme-applied', style.accent === '#075b80' && style.buttonBg === 'rgb(24, 24, 22)' && style.buttonColor === 'rgb(255, 255, 255)' && style.searchType === 'search' && style.searchLabel === 'Search by task name or ID' && style.searchFont === '16px', JSON.stringify(style))
    const search = page.getByRole('searchbox', { name: 'Search by task name or ID' })
    await search.fill('Check')
    await page.waitForFunction(() => document.querySelectorAll('#tasks li').length === 4)
    rec.record('consumer-search', (await page.locator('#tasks li').count()) === 4 && (await search.inputValue()) === 'Check' && /4 tasks/.test(await page.locator('[role=status]').first().innerText()), 'SearchField filters tasks by title/id; count reflects 4 tasks matching "check" (including checklist)')
    await page.locator('#tasks li button').first().click()
    const selected = page.getByText('Selected: Check backup snapshot (t1)', { exact: true })
    rec.record('consumer-row-activate', await selected.isVisible(), 'Selection shows name and ID')
    await search.fill('t3')
    rec.record('consumer-selection-hidden', !await page.getByText(/^Selected:/).count() && await page.getByText('1 task', { exact: true }).isVisible(), 'Searching by ID hides the previous selection and uses a singular count')
    await search.fill('Check')
    rec.record('consumer-selection-restored', await selected.isVisible(), 'Matching the selected row again restores its summary')

    const retry = page.getByRole('button', { name: 'Retry' })
    const refresh = page.getByRole('button', { name: 'Refresh', exact: true })
    const lastCheck = page.locator('header p')
    const results = page.locator('#tasks li')
    await page.getByRole('button', { name: 'Go offline' }).click()
    await refresh.click()
    const alert = page.getByRole('alert')
    await alert.waitFor()
    rec.record('consumer-failure-retains', (await alert.innerText()).includes('offline') &&
      await results.count() === 4 && await search.inputValue() === 'Check' &&
      (await lastCheck.innerText()).includes('10:24:00'), 'Offline refresh retains the filtered list and previous timestamp')
    await search.fill('t3')
    rec.record('consumer-retry-offline', await retry.isDisabled() && await results.count() === 1 &&
      (await results.first().innerText()).includes('Rotate storage keys'), 'Offline search still works while Retry is disabled')
    await search.fill('Check')
    await page.getByRole('button', { name: 'Go online' }).click()
    rec.record('consumer-reconnected', await alert.count() === 0 && await retry.isEnabled() &&
      await page.getByRole('status').filter({ hasText: 'Back online' }).isVisible() &&
      (await lastCheck.innerText()).includes('10:24:00'), 'Reconnecting does not imply a successful refresh')
    await retry.press('Enter')
    await page.getByText(/Last checked .*10:25:00/).waitFor()
    await page.waitForFunction(() => document.activeElement?.textContent === 'Refresh')
    rec.record('consumer-retry-succeeds', await results.count() === 4 && await search.inputValue() === 'Check' &&
      await page.getByText('4 tasks', { exact: true }).isVisible() && await retry.count() === 0 &&
      await refresh.evaluate(el => el === document.activeElement), 'Retry updates the time, keeps the query and returns focus to Refresh')

    await page.setViewportSize({ width: 320, height: 800 })
    await search.fill('t9')
    const clear = page.getByRole('button', { name: 'Clear search' })
    rec.record('consumer-no-match', await clear.isVisible() && await results.count() === 0 &&
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'No-match action fits at 320px')
    await clear.press('Enter')
    rec.record('consumer-recover-search', await results.count() === 6 && await search.inputValue() === '' &&
      await search.evaluate(el => document.activeElement === el), 'Clear search restores all tasks and returns focus to input')
    await page.setViewportSize({ width: 1024, height: 900 })
    await search.fill('Check')
    await search.fill('')
    await page.waitForFunction(() => document.querySelectorAll('#tasks li').length === 6)
    rec.record('consumer-clear-focus', await search.evaluate(el => document.activeElement === el), 'focus stays on the search field after clearing')
    rec.record('consumer-no-external-or-errors', blocked.length === 0 && pageErrors.length === 0, `blocked=${blocked.length} pageErrors=${pageErrors.length}`)
    await page.screenshot({ path: join(ctx.evidenceDir, 'screenshots', 'V12-consumer-1024.png'), fullPage: true })
    rec.addEvidence('screenshots/V12-consumer-1024.png', 'blank consumer built from package snapshots only')
  } finally {
    await context.close()
    await server.close()
  }

  // Docs performance observation (record only, not a pass/fail budget).
  const perfPath = join(ctx.resultsDir, 'perf-docs.json')
  if (existsSync(perfPath)) {
    const perf = readJson(perfPath)
    const dev = typeof perf.device === 'string' ? perf.device : JSON.stringify(perf.device ?? null)
    rec.record('docs-perf-recorded', perf.tasks === 1000 && typeof perf.p95Ms === 'number' && perf.samples >= 20 && !!perf.device, `1,000 synthetic tasks, samples=${perf.samples}, P50=${perf.p50Ms}ms, P95=${perf.p95Ms}ms, device=${String(dev).slice(0, 120)}, method=${String(perf.method ?? 'n/a').slice(0, 80)}`)
    rec.addEvidence('perf-docs.json', 'docs 1,000-row filter P95')
  } else {
    rec.record('docs-perf-recorded', false, 'results/perf-docs.json missing (docs suite must run first)')
  }
  rec.finish()
  return { ok: rec.failed === 0, files: [join(ctx.resultsDir, 'V12.json')] }
}
