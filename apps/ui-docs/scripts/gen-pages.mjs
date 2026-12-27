#!/usr/bin/env node
// Generates the real static HTML documents for every documentation route.
// Each route gets its own index.html with a unique title, description and
// data-page/data-slug marker; the shared entry script renders the page body.
// Keeping this generator in the repo makes the multi-page shell reviewable,
// while the generated files are ordinary static HTML committed with the app.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.resolve(here, '..')

const { version } = JSON.parse(readFileSync(path.join(appRoot, 'package.json'), 'utf8'))

const COMPONENTS = [
  ['link', 'Link', 'A'],
  ['button', 'Button', 'A'],
  ['search-field', 'SearchField', 'A'],
  ['select', 'Select', 'A'],
  ['filter-group', 'FilterGroup', 'A'],
  ['toolbar', 'Toolbar', 'A'],
  ['list-row', 'ListRow', 'A'],
  ['notice', 'Notice', 'A'],
  ['empty-state', 'EmptyState', 'A'],
  ['module-switcher', 'ModuleSwitcher', 'B'],
  ['disclosure', 'Disclosure', 'B'],
  ['dialog', 'Dialog', 'B'],
  ['prose', 'Prose', 'B'],
  ['code-block', 'CodeBlock', 'B'],
  ['data-table', 'DataTable', 'B'],
]

const ROUTES = [
  { file: 'index.html', page: 'home', title: 'Ming UI · 组件与阅读主题', description: `Ming UI ${version} 提供中英文排版样式和 React 组件。下载 CSS，或直接试用文章目录、编辑列表和键盘操作示例。` },
  { file: 'start/index.html', page: 'start', title: '快速开始 · Ming UI', description: '下载样式表，给 HTML、Astro 或 React 页面添加 Ming UI 样式。' },
  { file: 'foundations/index.html', page: 'foundations', title: '主题基础 · Ming UI', description: 'Ming UI 的色板与对比度、双语字阶、间距、焦点、密度与字体回退。' },
  { file: 'components/index.html', page: 'components', title: '组件目录 · Ming UI', description: '浏览 15 个组件的用法和示例。' },
  { file: 'patterns/index.html', page: 'patterns', title: '交互模式 · Ming UI', description: '试用文章筛选、断网重试和任务列表。' },
  { file: 'ai/index.html', page: 'ai', title: 'AI 指南 · Ming UI', description: '下载 Ming UI 使用指南、组件清单和主题变量。' },
  { file: 'versions/index.html', page: 'versions', title: '版本与变更 · Ming UI', description: `Ming UI ${version} 的变更记录和兼容性说明。` },
]

function documentFor({ title, description, page, slug, name, batch }) {
  const bodyAttrs = [`data-page="${page}"`, slug ? `data-slug="${slug}"` : null].filter(Boolean).join(' ')
  return `<!doctype html>
<html lang="zh-CN" data-ming-ui="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="description" content="${description}">
  <title>${title}</title>
  <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png">
  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
  <link rel="apple-touch-icon" href="/ming-ui.png">
  <script type="module" src="/src/main.tsx"></script>
</head>
<body ${bodyAttrs}>
  <div id="app"></div>
  <noscript>启用 JavaScript 可查看示例。也可以直接下载<a href="/ming-ui.css" download>样式表</a>或<a href="/components.json">组件清单</a>。</noscript>
</body>
</html>
`
}

const written = []
for (const route of ROUTES) {
  const target = path.join(appRoot, route.file)
  mkdirSync(path.dirname(target), { recursive: true })
  writeFileSync(target, documentFor(route))
  written.push(route.file)
}
for (const [slug, name, batch] of COMPONENTS) {
  const file = `components/${slug}/index.html`
  const target = path.join(appRoot, file)
  mkdirSync(path.dirname(target), { recursive: true })
  writeFileSync(
    target,
    documentFor({
      page: 'component',
      slug,
      name,
      batch,
      title: `${name} · Ming UI`,
      description: `学习如何使用 ${name}，查看示例代码、参数和键盘操作。`,
    }),
  )
  written.push(file)
}
console.log(`[gen-pages] wrote ${written.length} static HTML documents to apps/ui-docs`)
for (const file of written) console.log(`  /${file.replace(/index\.html$/, '')}`)
