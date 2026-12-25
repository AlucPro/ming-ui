import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { repoRoot, localDir } from './lib/repo.mjs'
import { browserEnv, launchBrowser } from './lib/browser.mjs'
import { serveDir } from './lib/servers.mjs'

const resultsDir = join(localDir, 'results')
const evidenceDir = join(localDir, 'evidence')
const screenshotsDir = join(evidenceDir, 'screenshots')
for (const dir of [resultsDir, screenshotsDir]) mkdirSync(dir, { recursive: true })
const browser = await launchBrowser()
let server
try {
  server = await serveDir(join(repoRoot, 'apps/ui-docs/dist'))
  const ctx = { repoRoot, browser, docsUrl: server.url, evidenceDir, resultsDir, screenshotsDir, env: browserEnv(browser), log: console.log }
  for (const suite of ['./tests/theme', './docs/components', './tests/docs', './tests/a11y', './tests/distribution']) {
    const { run } = await import(suite + '.test.mjs')
    const result = await run(ctx)
    console.log(result.ok ? 'PASS' : 'FAIL', suite)
    if (!result.ok) process.exitCode = 1
  }
} finally {
  await browser.close()
  await server?.close()
}
