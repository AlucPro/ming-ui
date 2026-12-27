#!/usr/bin/env node
// pnpm ui:check — static contract, token, manifest, boundary, link and budget checks.
import { publicContentIssues } from '../../apps/ui-docs/scripts/public-content.mjs'
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join, relative } from 'node:path'
import { pathToFileURL } from 'node:url'
import { transform } from 'lightningcss'
import { createRecorder } from './lib/results.mjs'
import { repoRoot, readJson } from './lib/repo.mjs'

const EXPECTED = [
  ['Link', 'A', 'ming-link', 'html', 'link'],
  ['Button', 'A', 'ming-button', 'html,react', 'button'],
  ['SearchField', 'A', 'ming-search', 'html,react', 'search-field'],
  ['Select', 'A', 'ming-select', 'html', 'select'],
  ['FilterGroup', 'A', 'ming-filters', 'html,react', 'filter-group'],
  ['Toolbar', 'A', 'ming-toolbar', 'html,react', 'toolbar'],
  ['ListRow', 'A', 'ming-row', 'html,react', 'list-row'],
  ['Notice', 'A', 'ming-notice', 'html,react', 'notice'],
  ['EmptyState', 'A', 'ming-empty', 'html,react', 'empty-state'],
  ['ModuleSwitcher', 'B', 'ming-modules', 'html,react', 'module-switcher'],
  ['Disclosure', 'B', 'ming-disclosure', 'html', 'disclosure'],
  ['Dialog', 'B', 'ming-dialog', 'html,react', 'dialog'],
  ['Prose', 'B', 'ming-prose', 'html', 'prose'],
  ['CodeBlock', 'B', 'ming-code', 'html', 'code-block'],
  ['DataTable', 'B', 'ming-table', 'html', 'data-table'],
]
const REACT_EXPORTS = ['Button', 'SearchField', 'FilterGroup', 'Toolbar', 'ListRow', 'Notice', 'EmptyState', 'ModuleSwitcher', 'Dialog']
const VALID_KEYS = ['link', 'button', 'search-field', 'select', 'filter-group', 'toolbar', 'list-row', 'notice', 'empty-state', 'module-switcher', 'disclosure', 'dialog', 'prose', 'code-block', 'data-table']

function walk(dir, filter = () => true) {
  const out = []
  if (!existsSync(dir)) return out
  const visit = current => {
    for (const name of readdirSync(current).sort()) {
      if (['node_modules', '.obsidian', '.git'].includes(name)) continue
      const full = join(current, name)
      const st = statSync(full)
      if (st.isDirectory()) visit(full)
      else if (st.isFile() && filter(full)) out.push(full)
    }
  }
  visit(dir)
  return out
}

const read = path => readFileSync(join(repoRoot, path), 'utf8')
const exists = path => existsSync(join(repoRoot, path))

function exportedNames(indexSource) {
  const names = new Set()
  for (const match of indexSource.matchAll(/export\s+(?:type\s+)?\{([^}]+)\}(?:\s+from\s+['"][^'"]+['"])?/g)) {
    for (const part of match[1].split(',')) {
      const item = part.trim().replace(/^type\s+/, '')
      if (!item) continue
      const alias = item.split(/\s+as\s+/)
      names.add((alias[1] ?? alias[0]).trim())
    }
  }
  for (const match of indexSource.matchAll(/export\s+(?:async\s+)?(?:function|const|class)\s+([A-Za-z0-9_$]+)/g)) names.add(match[1])
  for (const match of indexSource.matchAll(/export\s+\*\s+from\s+['"]([^'"]+)['"]/g)) names.add('*' + match[1])
  return names
}

/** Extract top-level-ish rule selectors from CSS and validate every selector is scoped. */
function checkScopedCss(css, file) {
  const violations = []
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let i = 0
  const selectors = []
  function scan(end, context) {
    let prelude = ''
    while (i < end) {
      const ch = clean[i]
      if (ch === '"' || ch === "'") {
        const quote = ch; prelude += ch; i++
        while (i < end && clean[i] !== quote) { if (clean[i] === '\\') { prelude += clean[i++]; } prelude += clean[i++] }
        if (i < end) prelude += clean[i++]
        continue
      }
      if (ch === '{') {
        const head = prelude.trim(); prelude = ''; i++
        if (head.startsWith('@')) {
          const name = head.slice(1).split(/\s/)[0]
          if (/^(media|supports|layer|container|scope)$/.test(name)) { scan(findClose(i - 1), name); continue }
          if (/^(keyframes|-webkit-keyframes|font-face|property)$/.test(name)) { i = findClose(i - 1); continue }
          i = findClose(i - 1); continue
        }
        selectors.push({ selector: head, context })
        i = findClose(i - 1)
        continue
      }
      if (ch === '}') { i++; return }
      prelude += ch; i++
    }
  }
  function findClose(openIndex) {
    let depth = 0
    for (let j = openIndex; j < clean.length; j++) {
      const c = clean[j]
      if (c === '"' || c === "'") { const q = c; j++; while (j < clean.length && clean[j] !== q) { if (clean[j] === '\\') j++; j++ } continue }
      if (c === '{') depth++
      else if (c === '}') { depth--; if (depth === 0) return j }
    }
    return clean.length
  }
  scan(clean.length, '')
  for (const { selector } of selectors) {
    // split comma-separated selector list at top level
    const parts = []
    let depth = 0, current = ''
    for (const ch of selector) {
      if (ch === '(') depth++
      if (ch === ')') depth--
      if (ch === ',' && depth === 0) { parts.push(current); current = '' } else current += ch
    }
    parts.push(current)
    for (const raw of parts) {
      const s = raw.trim()
      if (!s) continue
      if (s === 'from' || s === 'to' || /^[\d.]+%$/.test(s)) continue
      const scoped = /^(\[data-ming-ui|:where\(\[data-ming-ui|:is\(\[data-ming-ui|\.ming-)/
      if (!scoped.test(s)) violations.push(`${file}: ${s.slice(0, 120)}`)
    }
  }
  return { selectors: selectors.length, violations }
}

function colorOf(value) {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') return value.value ?? value.hex ?? value.light ?? ''
  return ''
}

export async function runCheck({ log = message => console.log('[ui:check] ' + message) } = {}) {
  const rec = createRecorder('check', { resultsDir: join(repoRoot, '.local/ui-v1/results'), evidenceDir: join(repoRoot, '.local/ui-v1/evidence'), title: '静态契约检查' })
  rec.code = 'check'
  const check = (id, ok, detail = '') => rec.record(id, ok, detail)

  // ---------- package versions / exports ----------
  const corePkg = readJson(join(repoRoot, 'packages/ui-core/package.json'))
  const reactPkg = readJson(join(repoRoot, 'packages/ui-react/package.json'))
  const docsPkg = readJson(join(repoRoot, 'apps/ui-docs/package.json'))
  for (const [name, pkg] of [['core', corePkg], ['react', reactPkg], ['docs', docsPkg]]) {
    check(`version-${name}`, pkg.version === corePkg.version && pkg.private === true, `${pkg.name}@${pkg.version} private=${pkg.private}`)
  }
  check('core-name', corePkg.name === '@alucpro/ming-ui-core', corePkg.name)
  check('react-name', reactPkg.name === '@alucpro/ming-ui-react', reactPkg.name)
  check('core-exports', ['./theme.css', './controls.css', './prose.css', './tokens.json', './components.json'].every(key => corePkg.exports?.[key]), JSON.stringify(corePkg.exports))
  for (const [key, target] of Object.entries(corePkg.exports ?? {})) {
    if (key === './package.json') continue
    check(`core-export-target-${key}`, exists(join('packages/ui-core', target)), target)
  }
  check('react-exports-entry', reactPkg.exports?.['.'] === './src/index.ts', String(reactPkg.exports?.['.']))
  check('core-no-deps', !corePkg.dependencies || Object.keys(corePkg.dependencies).length === 0, JSON.stringify(corePkg.dependencies ?? {}))
  check('core-no-dev-deps', !corePkg.devDependencies || Object.keys(corePkg.devDependencies).length === 0, JSON.stringify(corePkg.devDependencies ?? {}))
  check('react-no-runtime-deps', !reactPkg.dependencies || Object.keys(reactPkg.dependencies).length === 0, JSON.stringify(reactPkg.dependencies ?? {}))
  check('react-peer-only', Object.keys(reactPkg.peerDependencies ?? {}).join(',') === 'react' && !reactPkg.peerDependencies?.['react-dom'], JSON.stringify(reactPkg.peerDependencies ?? {}))
  check('react-source-no-react-dom', !walk(join(repoRoot, 'packages/ui-react/src'), f => /\.(tsx?|jsx?)$/.test(f)).some(f => /from\s+['"]react-dom|from\s+['"]@alucpro\/|from\s+['"]astro/.test(readFileSync(f, 'utf8'))), 'ui-react imports react + relative modules only')

  const indexSource = exists('packages/ui-react/src/index.ts') ? read('packages/ui-react/src/index.ts') : ''
  const exported = exportedNames(indexSource)
  for (const name of REACT_EXPORTS) check(`react-export-${name}`, exported.has(name), name)
  check('react-export-count', REACT_EXPORTS.every(n => exported.has(n)) && !exported.has('Link') && !exported.has('Select'), `exports: ${[...exported].sort().join(', ')}`)

  // The install commands and standalone example ship separately from the workspace.
  const demo = readJson(join(repoRoot, 'examples/task-board/package.json'))
  for (const pkg of [corePkg, reactPkg]) {
    const archive = pkg.name.slice(1).replace('/', '-') + '-' + pkg.version + '.tgz'
    check('demo-' + pkg.name, demo.dependencies[pkg.name] === 'file:vendor/' + archive, archive)
  }
  for (const file of ['README.md', 'README.zh-CN.md']) {
    const guide = read(file)
    const paths = [...guide.matchAll(/(?:\]\(|src=")(\.\/[^")#]+)/g)].map(match => match[1])
    check('guide-' + file, [corePkg, reactPkg].every(pkg => guide.includes(pkg.name + '@' + pkg.version)) &&
      paths.includes('./docs/media/task-board.gif') && paths.every(exists), 'Install versions and local files in ' + file)
  }

  // ---------- tokens / CSS ----------
  const tokens = readJson(join(repoRoot, 'packages/ui-core/src/tokens.json'))
  check('tokens-schema', tokens.schemaVersion === 1 && tokens.libraryVersion === corePkg.version && tokens.unit === 'px', `schema=${tokens.schemaVersion} version=${tokens.libraryVersion} unit=${tokens.unit}`)
  const themeCss = read('packages/ui-core/src/theme.css')
  const controlsCss = read('packages/ui-core/src/controls.css')
  const proseCss = read('packages/ui-core/src/prose.css')
  const colors = tokens.colors ?? {}
  const missingColors = []
  for (const [key, value] of Object.entries(colors)) {
    const hex = colorOf(value)
    if (!/^#[0-9a-fA-F]{3,8}$/.test(hex)) continue
    const kebab = key.replace(/[A-Z]/g, m => '-' + m.toLowerCase())
    const re = new RegExp(`--ming-${kebab}\\s*:\\s*${hex.replace('#', '#')}\\s*;`, 'i')
    if (!re.test(themeCss)) missingColors.push(`${key}=${hex} (--ming-${kebab})`)
  }
  check('tokens-theme-sync', missingColors.length === 0, missingColors.length ? 'missing: ' + missingColors.join(', ') : `${Object.keys(colors).length} color tokens present in theme.css`)
  check('theme-root-selector', /\[data-ming-ui=["']light["']\]/.test(themeCss), '[data-ming-ui="light"]')
  const cssNoComments = (themeCss + controlsCss + proseCss).replace(/\/\*[\s\S]*?\*\//g, '')
  check('fonts-not-embedded', !/@font-face/.test(cssNoComments) && !/\.(woff2?|ttf|otf)\b/.test(cssNoComments) && !/url\(/.test(cssNoComments), 'no @font-face / font binaries / url() in ui-core')
  check('no-remote-urls', !/https?:\/\//.test(cssNoComments), 'no remote URL references in ui-core CSS')
  const scoped = {}
  for (const [file, css] of [['theme.css', themeCss], ['controls.css', controlsCss], ['prose.css', proseCss]]) {
    scoped[file] = checkScopedCss(css, file)
    check(`css-scoped-${file}`, scoped[file].violations.length === 0, scoped[file].violations.length ? scoped[file].violations.slice(0, 8).join(' | ') : `${scoped[file].selectors} rules, all under [data-ming-ui]/.ming-*`)
  }
  check('no-bare-globals', !/(^|\})\s*(body|button|input|select|table|html|:root|\*)\s*[,{]/m.test(controlsCss + proseCss + themeCss.replace(/\/\*[\s\S]*?\*\//g, '')), 'no bare body/button/root selectors')

  // ---------- components.json ----------
  const manifest = readJson(join(repoRoot, 'packages/ui-core/src/components.json'))
  check('manifest-schema', manifest.schemaVersion === 1 && manifest.libraryVersion === corePkg.version, `schema=${manifest.schemaVersion} version=${manifest.libraryVersion}`)
  const components = manifest.components ?? []
  check('manifest-count', Array.isArray(components) && components.length === 15, `${components.length} entries`)
  const names = components.map(c => c.name)
  check('manifest-names', new Set(names).size === 15 && EXPECTED.every(([name]) => names.includes(name)), names.join(', '))
  const allCss = themeCss + controlsCss + proseCss
  const docsPagesSource = walk(join(repoRoot, 'apps/ui-docs/src'), f => /\.(tsx?|html|json)$/.test(f)).map(f => readFileSync(f, 'utf8')).join('\n')
  for (const [name, batch, className, platforms, slug] of EXPECTED) {
    const item = components.find(c => c.name === name)
    if (!item) { check(`manifest-${name}`, false, 'missing entry'); continue }
    const problems = []
    if (item.batch !== batch) problems.push('batch')
    if (item.className !== className) problems.push('className')
    if (item.platforms?.slice().sort().join(',') !== platforms) problems.push('platforms')
    if (!Array.isArray(item.requiredProps) && name !== 'Link' && name !== 'Select' && name !== 'Disclosure' && name !== 'Prose' && name !== 'CodeBlock' && name !== 'DataTable') problems.push('requiredProps')
    if (!Array.isArray(item.states) || !item.states.length || item.states.some(state => typeof state !== 'string' || !state.trim())) problems.push('states')
    if (!Array.isArray(item.checks) || !item.checks.includes('V11') || !item.checks.every(c => /^V\d\d/.test(c))) problems.push('checks')
    if (item.docsAnchor !== `/components/#${slug}`) problems.push('docsAnchor')
    if (!item.example || !exists(item.example)) problems.push('example missing: ' + item.example)
    if (REACT_EXPORTS.includes(name)) {
      if (item.reactImport !== '@alucpro/ming-ui-react' || item.exportName !== name) problems.push('react export metadata')
    } else if (item.reactImport) problems.push('unexpected reactImport')
    if (!new RegExp(`\\.${className}(?![a-zA-Z0-9_-])`).test(allCss)) problems.push('class not styled')
    const exampleSource = item.example && exists(item.example) ? read(item.example) : ''
    if (item.example?.endsWith('.html')) {
      if (!/ming-/.test(exampleSource) || !exampleSource.includes(className)) problems.push('HTML example does not use className')
    } else if (!exampleSource.includes(`import {`) || !exampleSource.includes('@alucpro/ming-ui-react') || !exampleSource.includes(item.exportName ?? '__none__')) {
      problems.push('React example does not import/use the exported component')
    }
    if (!docsPagesSource.includes(`'${name}'`) && !docsPagesSource.includes(`"${name}"`)) problems.push('not referenced by docs source')
    check(`manifest-${name}`, problems.length === 0, problems.length ? problems.join(', ') : `${item.batch} ${item.className} example=${item.example}`)
  }

  // ---------- examples ----------
  const exampleDir = join(repoRoot, 'apps/ui-docs/src/examples')
  const exampleFiles = walk(exampleDir)
  check('examples-count', exampleFiles.length >= 15, `${exampleFiles.length} files in apps/ui-docs/src/examples`)
  for (const item of components) {
    if (!item.example || !exists(item.example)) continue
    const source = read(item.example)
    if (item.example.endsWith('.tsx')) {
      const imports = /import\s*\{([^}]+)\}\s*from\s*['"]@alucpro\/ming-ui-react['"]/.exec(source)?.[1] ?? ''
      const imported = imports.split(',').map(s => s.trim().split(/\s+as\s+/)[0].replace(/^type\s+/, '')).filter(Boolean)
      check(`example-import-${item.name}`, imported.includes(item.exportName), `imports ${imported.join(', ') || '(none)'}`)
    } else {
      check(`example-html-${item.name}`, source.includes(item.className), `.${item.className} in HTML example`)
    }
  }
  const docsExampleSource = exists('apps/ui-docs/src/lib/examples.ts') ? read('apps/ui-docs/src/lib/examples.ts') : ''
  check('examples-wired-into-docs', components.every(c => docsExampleSource.includes(c.name) || docsPagesSource.includes(c.example.split('/').pop())), 'docs example registry references all 15 examples')

  // ---------- docs dist / links / downloads ----------
  const docsDist = join(repoRoot, 'apps/ui-docs/dist')
  check('docs-dist-built', existsSync(join(docsDist, 'index.html')), 'apps/ui-docs/dist/index.html')
  const routes = ['', 'start', 'foundations', 'components', 'patterns', 'ai', 'versions', ...VALID_KEYS.map(k => 'components/' + k)]
  const missingRoutes = routes.filter(route => !existsSync(join(docsDist, route, 'index.html')))
  check('docs-routes', missingRoutes.length === 0, missingRoutes.length ? 'missing: ' + missingRoutes.join(', ') : `${routes.length} static entries`)
  const missingIcons = routes.filter(route => {
    const page = join(docsDist, route, 'index.html')
    if (!existsSync(page)) return true
    const html = readFileSync(page, 'utf8')
    return ![16, 32].every(size => html.includes(`sizes="${size}x${size}" href="/favicon-${size}.png"`)) ||
      !html.includes('rel="apple-touch-icon" href="/ming-ui.png"')
  })
  check('docs-icons', !missingIcons.length, missingIcons.length ? missingIcons.join(', ') : 'All static entries include both favicon sizes and the touch icon')
  for (const file of ['ai.md', 'changelog.md', 'components.json', 'tokens.json', 'ming-ui.css']) {
    const source = file.endsWith('.md') ? 'resources' : 'public'
    check('docs-download-' + file, existsSync(join(docsDist, file)) &&
      readFileSync(join(docsDist, file), 'utf8') === read('apps/ui-docs/' + source + '/' + file), file + ' matches public edition')
  }
  const published = readJson(join(docsDist, 'components.json'))
  check('docs-public-manifest', published.libraryVersion === manifest.libraryVersion &&
    published.components.length === components.length && components.every(entry => {
      const item = published.components.find(c => c.name === entry.name)
      return item && item.example === '/components/' + entry.docsAnchor.split('#')[1] + '/#example' &&
        !('checks' in item || 'batch' in item) &&
        ['className','platforms','requiredProps','optionalProps','states','reactImport','exportName','docsAnchor']
          .every(key => JSON.stringify(item[key]) === JSON.stringify(entry[key]))
    }), 'public manifest links to runnable examples and retains component API')
  const leaks = publicContentIssues(docsDist)
  check('docs-public-content', !leaks.length, leaks.join(', ') || 'public artifacts checked for internal markers')
  // internal links present in source + dist HTML resolve to a real dist file or route
  const linkSources = [
    ...walk(join(repoRoot, 'apps/ui-docs/src/pages'), f => /\.tsx?$/.test(f)),
    join(repoRoot, 'apps/ui-docs/src/components/DocsLayout.tsx'),
    join(repoRoot, 'apps/ui-docs/src/main.tsx'),
    ...walk(join(repoRoot, 'apps/ui-docs'), f => f.endsWith('.html') && !f.includes('/dist/')),
    ...walk(docsDist, f => f.endsWith('.html')),
  ].filter(f => existsSync(f))
  const brokenLinks = new Set()
  const externalLinks = new Set()
  for (const file of linkSources) {
    const text = readFileSync(file, 'utf8')
    for (const match of text.matchAll(/(href|src)=["']([^"']+)["']/g)) {
      const attr = match[1]
      let target = match[2]
      if (/^(https?:)?\/\//.test(target)) {
        // External anchor hrefs are ordinary links; only loaded resources (src / stylesheets) are external dependencies.
        const before = text.slice(Math.max(0, match.index - 120), match.index)
        const isStylesheet = attr === 'href' && /<link[^>]*rel=["']?stylesheet[^>]*$/.test(before)
        if (attr === 'src' || isStylesheet) externalLinks.add(target)
        continue
      }
      if (attr === 'src' && /^(data:|#)/.test(target)) continue
      if (/^(mailto:|data:|#|javascript:)/.test(target)) continue
      if (target.includes('${')) continue
      target = target.split('#')[0].split('?')[0]
      if (!target) continue
      // Illustrative product/consumer links inside docs copy (and conceptual package paths) are not site routes.
      if (/^\/(blog|sre|ming-ui|src)(\/|$)/.test(target)) continue
      if (target.endsWith('.js') && file.endsWith('.html') && file.startsWith(join(repoRoot, 'apps/ui-docs'))) continue
      const clean = target.startsWith('/') ? target.slice(1) : target
      const candidates = [join(docsDist, clean), join(docsDist, clean, 'index.html'), join(docsDist, clean + '.html'), join(docsDist, clean + '/index.html')]
      if (!candidates.some(c => existsSync(c) && statSync(c).isFile())) brokenLinks.add(`${relative(repoRoot, file)} → ${match[2]}`)
    }
  }
  const cssExternal = [...walk(join(repoRoot, 'apps/ui-docs/src'), f => f.endsWith('.css')), ...walk(docsDist, f => f.endsWith('.css'))].flatMap(file => [...readFileSync(file, 'utf8').matchAll(/url\(\s*["']?(https?:\/\/[^)"']+)/g)].map(m => m[1]))
  for (const url of cssExternal) externalLinks.add(url)
  check('docs-internal-links', brokenLinks.size === 0, brokenLinks.size ? [...brokenLinks].slice(0, 10).join(' | ') : `${linkSources.length} docs html/source files scanned`)
  check('docs-no-external-resources', externalLinks.size === 0, externalLinks.size ? [...externalLinks].slice(0, 6).join(', ') : 'no external src/stylesheet/font resources in docs sources or built HTML')
  check('docs-no-local-data', exists('apps/ui-docs/src/main.tsx') && !/\.local\//.test(read('apps/ui-docs/src/main.tsx') + (exists('apps/ui-docs/vite.config.ts') ? read('apps/ui-docs/vite.config.ts') : '')), 'docs app does not read .local')
  check('docs-no-root-build-script', !docsPkg.scripts?.build && !docsPkg.scripts?.dev && !!docsPkg.scripts?.['build:docs'] && !!docsPkg.scripts?.['dev:docs'], JSON.stringify(docsPkg.scripts))

  // ---------- dependency boundary / migrations ----------
  check('docs-uses-ui', docsPkg.dependencies?.['@alucpro/ming-ui-core'] === 'workspace:*' && docsPkg.dependencies?.['@alucpro/ming-ui-react'] === 'workspace:*', JSON.stringify(docsPkg.dependencies))

  // React single instance (lockfile + resolved store paths)
  const lock = read('pnpm-lock.yaml')
  const reactVersions = [...new Set([...lock.matchAll(/^\s{2}react@([^:]+):/gm)].map(m => m[1]))]
  check('react-single-version', reactVersions.length === 1, `react versions in lockfile: ${reactVersions.join(', ')}`)
  for (const app of ['ui-docs']) {
    const link = join(repoRoot, 'apps', app, 'node_modules/react')
    const resolved = existsSync(link) ? (await import('node:fs')).realpathSync(link) : ''
    check(`react-single-runtime-${app}`, /react@19\.3\.1/.test(resolved), resolved.replace(repoRoot + '/', '') || 'not linked')
  }

  // ---------- CSS budget ----------
  // Expand local imports, dedupe, minify and gzip theme + A-batch control styles.
  const inputs = [join(repoRoot, 'packages/ui-core/src/theme.css'), join(repoRoot, 'packages/ui-core/src/controls.css')]
  const expanded = inputs.map(file => readFileSync(file, 'utf8')).join('\n')
  check('budget-no-imports', !/@import\s/.test(expanded), 'theme.css + controls.css are self-contained')
  const minified = transform({ code: Buffer.from(expanded), minify: true, filename: 'ming-ui-theme-controls.css' }).code
  const gzipBytes = gzipSync(minified, { level: 9 }).length
  const budget = {
    schemaVersion: 1, measuredAt: new Date().toISOString(),
    inputs: ['packages/ui-core/src/theme.css', 'packages/ui-core/src/controls.css'],
    tool: 'lightningcss 1.33.0 transform(minify) + node:zlib gzip(level 9)',
    expandedBytes: Buffer.byteLength(expanded), minifiedBytes: minified.length, gzipBytes, budgetGzipBytes: 15 * 1024,
    fontsExcluded: true,
  }
  mkdirSync(join(repoRoot, '.local/ui-v1/results'), { recursive: true })
  writeFileSync(join(repoRoot, '.local/ui-v1/results/budget.json'), JSON.stringify(budget, null, 2))
  check('css-budget', gzipBytes <= 15 * 1024, `expanded ${budget.expandedBytes} B → minified ${budget.minifiedBytes} B → gzip ${gzipBytes} B (budget 15360 B)`)

  const result = rec.finish({ budget })
  const failed = result.assertions.filter(a => !a.ok)
  if (failed.length) {
    log(`FAILED ${failed.length}/${result.assertions.length} checks`)
    for (const item of failed) log('  ✗ ' + item.id + ': ' + item.detail)
    process.exitCode = 1
  } else {
    log(`all ${result.assertions.length} checks passed`)
  }
  return result
}

if (process.argv[1] && import.meta.url === pathToFileURL(join(repoRoot, 'scripts/ui-v1/check.mjs')).href) {
  try { await runCheck() } catch (error) { console.error('[ui:check] FAILED: ' + (error?.stack ?? error)); process.exitCode = 1 }
}
