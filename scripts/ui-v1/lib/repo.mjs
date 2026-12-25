import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

export const uiDir = dirname(dirname(fileURLToPath(import.meta.url)))
export const repoRoot = resolve(uiDir, '../..')
export const localDir = join(repoRoot, '.local/ui-v1')

export function git(args, cwd = repoRoot) {
  return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim()
}

export function sha256(data) {
  return createHash('sha256').update(data).digest('hex')
}

export function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

export function exists(path) {
  return existsSync(path)
}

/** Deterministic hash of a directory tree (relative paths + bytes), skipping ignored junk. */
export function hashTree(dir, skip = new Set(['node_modules', '.git', '.local', 'dist', '.astro', '.wrangler', '.pnpm-store'])) {
  const entries = []
  function walk(current) {
    for (const name of readdirSync(current).sort()) {
      if (skip.has(name)) continue
      const full = join(current, name)
      const st = statSync(full)
      if (st.isDirectory()) walk(full)
      else if (st.isFile()) entries.push([relative(dir, full).split(sep).join('/'), full])
    }
  }
  walk(dir)
  const hash = createHash('sha256')
  for (const [name, full] of entries.sort(([a], [b]) => a.localeCompare(b))) {
    hash.update(name + '\0')
    hash.update(readFileSync(full))
    hash.update('\0')
  }
  return { hash: hash.digest('hex'), files: entries.length }
}

export const sleep = ms => new Promise(r => setTimeout(r, ms))
