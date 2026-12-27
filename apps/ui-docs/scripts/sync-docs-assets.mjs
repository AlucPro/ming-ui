#!/usr/bin/env node
// Public downloads are built separately from internal package documentation.
import { brandFiles } from './public-content.mjs'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.resolve(here, '..')
const repoRoot = path.resolve(appRoot, '../..')
const coreRoot = path.join(repoRoot, 'packages/ui-core')
const reactRoot = path.join(repoRoot, 'packages/ui-react')
const publicDir = path.join(appRoot, 'public')
const examplesDir = path.join(appRoot, 'src/examples')

export const EXPECTED_COMPONENTS = [
  'Link',
  'Button',
  'SearchField',
  'Select',
  'FilterGroup',
  'Toolbar',
  'ListRow',
  'Notice',
  'EmptyState',
  'ModuleSwitcher',
  'Disclosure',
  'Dialog',
  'Prose',
  'CodeBlock',
  'DataTable',
]

const REACT_EXPORTS = [
  'Button',
  'SearchField',
  'FilterGroup',
  'Toolbar',
  'ListRow',
  'Notice',
  'EmptyState',
  'ModuleSwitcher',
  'Dialog',
]

function fail(message) {
  console.error(`[sync-docs-assets] ${message}`)
  process.exit(1)
}

function readJson(file, label) {
  if (!existsSync(file)) fail(`缺少 ${label}：${path.relative(repoRoot, file)}（请先由 C 交付包源码）`)
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    fail(`${label} 不是合法 JSON：${error.message}`)
  }
}

const corePkg = readJson(path.join(coreRoot, 'package.json'), 'packages/ui-core/package.json')
const reactPkg = readJson(path.join(reactRoot, 'package.json'), 'packages/ui-react/package.json')
const docsPkg = readJson(path.join(appRoot, 'package.json'), 'apps/ui-docs/package.json')

const version = docsPkg.version
if (!version) fail('apps/ui-docs/package.json 缺少 version')
for (const [label, pkg] of [
  ['@alucpro/ming-ui-core', corePkg],
  ['@alucpro/ming-ui-react', reactPkg],
  ['@ming/ui-docs', docsPkg],
]) {
  if (pkg.version !== version) fail(`${label} 版本 ${pkg.version} 与文档站版本 ${version} 不一致`)
}

const components = readJson(path.join(coreRoot, 'src/components.json'), 'components.json')
const tokens = readJson(path.join(coreRoot, 'src/tokens.json'), 'tokens.json')

if (components.schemaVersion !== 1) fail(`components.json schemaVersion 应为 1，实际 ${components.schemaVersion}`)
if (components.libraryVersion !== version) {
  fail(`components.json libraryVersion ${components.libraryVersion} 与包版本 ${version} 不一致`)
}
if (!Array.isArray(components.components) || components.components.length !== EXPECTED_COMPONENTS.length) {
  fail(`components.json 应正好包含 ${EXPECTED_COMPONENTS.length} 项，实际 ${components.components?.length}`)
}
const names = components.components.map((entry) => entry.name)
const missing = EXPECTED_COMPONENTS.filter((name) => !names.includes(name))
const extra = names.filter((name) => !EXPECTED_COMPONENTS.includes(name))
if (missing.length || extra.length || new Set(names).size !== names.length) {
  fail(`components.json 组件名不符合契约：缺少 [${missing}]，多出 [${extra}]，或存在重复`)
}
for (const entry of components.components) {
  if (typeof entry.checks !== 'object' || !Array.isArray(entry.checks) || entry.checks.length === 0) {
    fail(`components.json ${entry.name} 缺少 checks`)
  }
  if (!entry.example) fail(`components.json ${entry.name} 缺少 example`)
  if (!existsSync(path.join(repoRoot, entry.example))) {
    fail(`components.json ${entry.name} 的 example 不存在：${entry.example}`)
  }
  if (!entry.docsAnchor || !entry.docsAnchor.startsWith('/components/#')) {
    fail(`components.json ${entry.name} 的 docsAnchor 应指向 /components/#<kebab>：${entry.docsAnchor}`)
  }
  if (REACT_EXPORTS.includes(entry.name)) {
    if (entry.reactImport !== '@alucpro/ming-ui-react' || entry.exportName !== entry.name) {
      fail(`components.json ${entry.name} 应填写 reactImport=@alucpro/ming-ui-react 与 exportName=${entry.name}`)
    }
  }
}
// Each example referenced by the manifest must live in src/examples and keep
// the documented naming convention.
for (const entry of components.components) {
  const expected = path.join(examplesDir, `${entry.name}Example.${REACT_EXPORTS.includes(entry.name) ? 'tsx' : 'html'}`)
  if (path.resolve(repoRoot, entry.example) !== expected) {
    fail(`components.json ${entry.name} 的 example 路径应为 ${path.relative(repoRoot, expected)}，实际 ${entry.example}`)
  }
}

// tokens.json carries the library version (top level `version` or
// `libraryVersion`); make sure the public copy states the same version.
const tokenVersion = tokens.libraryVersion ?? tokens.version ?? tokens.meta?.version
if (tokenVersion !== version) {
  fail(`tokens.json 版本 (${tokenVersion}) 与包版本 ${version} 不一致`)
}

if (!existsSync(publicDir)) mkdirSync(publicDir, { recursive: true })
for (const file of brandFiles) {
  copyFileSync(path.join(appRoot, 'resources/brand', file), path.join(publicDir, file))
}
const entries = components.components.map(({
  name, className, platforms, requiredProps, optionalProps, states,
  docsAnchor, reactImport, exportName,
}) => ({
  name, className, platforms, requiredProps, optionalProps, states,
  docsAnchor, reactImport, exportName,
  example: '/components/' + docsAnchor.split('#')[1] + '/#example',
}))
const css = ['theme', 'controls', 'prose'].map(name =>
  readFileSync(path.join(coreRoot, 'src', name + '.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
).join('\n')
for (const file of ['ai.md', 'changelog.md']) {
  const text = readFileSync(path.join(appRoot, 'resources', file), 'utf8')
  if (!text.startsWith('# Ming UI ' + version + '\n')) fail(file + ' 版本不匹配')
  writeFileSync(path.join(publicDir, file), text)
}
writeFileSync(path.join(publicDir, 'ming-ui.css'), css)
writeFileSync(path.join(publicDir, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n')
writeFileSync(path.join(publicDir, 'components.json'), JSON.stringify({
  schemaVersion: 1, libraryVersion: version, components: entries,
}, null, 2) + '\n')
console.log('Ming UI ' + version + ' · ' + entries.length + ' components')
