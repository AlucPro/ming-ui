import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(fileURLToPath(import.meta.url))

// Static multi-page entries. Each route is a real HTML document so direct
// navigation, refresh and static hosting work without a client-side router.
const pages = [
  'index.html',
  'start/index.html',
  'foundations/index.html',
  'components/index.html',
  'patterns/index.html',
  'ai/index.html',
  'versions/index.html',
]

const slugs = [
  'link',
  'button',
  'search-field',
  'select',
  'filter-group',
  'toolbar',
  'list-row',
  'notice',
  'empty-state',
  'module-switcher',
  'disclosure',
  'dialog',
  'prose',
  'code-block',
  'data-table',
]

const inputs = Object.fromEntries(
  [...pages, ...slugs.map((slug) => `components/${slug}/index.html`)].map((page) => [
    page.replace(/\/index\.html$/, '').replace(/\.html$/, '') || 'home',
    path.resolve(root, page),
  ]),
)

export default defineConfig({
  root,
  base: '/',
  appType: 'mpa',
  // Vite 8 transforms TSX with Oxc; no @vitejs/plugin-react is required for a
  // static site. Automatic JSX runtime keeps React 19's jsx-runtime import.
  oxc: {
    jsx: {
      runtime: 'automatic',
      importSource: 'react',
    },
  },
  server: {
    // Keep files outside the documentation app and its dependencies private.
    fs: { allow: [root, path.resolve(root, '../../packages'), path.resolve(root, '../../node_modules')] },
    strictPort: true,
    host: '127.0.0.1',
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    rolldownOptions: {
      input: inputs,
    },
  },
})
