import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// The public site consists only of page shells, generated assets and these downloads.
export const brandFiles = ['ming-ui.svg', 'ming-ui.png', 'favicon-16.png', 'favicon-32.png']
const downloads = new Set([...brandFiles, 'ai.md', 'changelog.md', 'components.json', 'tokens.json', 'ming-ui.css'])
const internal = /aluc-web|alucard|aluc\.me|\.local\/|\/Users\/|\/home\/[^/]+\/|apps\/ui-docs|packages\/ui-|scripts\/ui-v1|results\/perf-docs|design doc 23|pnpm ui:|PRIVATE PREVIEW|私有首版|[AB] 批|验收脚本|\/sre\/cloudflare|-----BEGIN [A-Z ]*PRIVATE KEY-----/i

export function publicContentIssues(root) {
  const issues = []
  function inspect(dir, prefix) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.obsidian') continue
      const name = prefix + entry.name
      const file = join(dir, entry.name)
      if (entry.isDirectory()) {
        inspect(file, name + '/')
        continue
      }
      const allowed = downloads.has(name) || /^(?:[a-z-]+\/)*index\.html$|^assets\/[\w.-]+\.(css|js)$/.test(name)
      if (!allowed || !entry.isFile() || internal.test(readFileSync(file, 'utf8'))) issues.push(name)
    }
  }
  inspect(root, '')
  return issues
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const issues = publicContentIssues(fileURLToPath(new URL('../dist/', import.meta.url)))
  if (issues.length) throw new Error('公开文档包含未批准的文件或内部标记 ' + issues.join(', '))
}
