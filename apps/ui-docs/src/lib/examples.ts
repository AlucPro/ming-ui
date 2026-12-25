// Registry of the 15 runnable examples under src/examples. React examples are
// imported as real modules (so they must import from @alucpro/ming-ui-react) and their
// source is imported with ?raw from the very same file. HTML examples are
// injected verbatim and shown from the same ?raw text.

import type { ComponentType } from 'react'

export interface ExampleModule {
  /** basename without extension, e.g. ButtonExample */
  key: string
  file: string
  raw: string
  kind: 'react' | 'html'
  Component?: ComponentType
}

const tsxRaw = import.meta.glob('../examples/*Example.tsx', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

const htmlRaw = import.meta.glob('../examples/*Example.html', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

const tsxLive = import.meta.glob('../examples/*Example.tsx', { eager: true }) as Record<
  string,
  { default: ComponentType }
>

function baseName(path: string): string {
  return (path.split('/').pop() ?? path).replace(/\.(tsx|html)$/, '')
}

const registry: Record<string, ExampleModule> = {}

for (const [path, raw] of Object.entries(tsxRaw)) {
  const key = baseName(path)
  registry[key] = { key, file: `${key}.tsx`, raw, kind: 'react', Component: tsxLive[path]?.default }
}

for (const [path, raw] of Object.entries(htmlRaw)) {
  const key = baseName(path)
  registry[key] = { key, file: `${key}.html`, raw, kind: 'html' }
}

export function getExample(key: string): ExampleModule {
  const example = registry[key]
  if (!example) {
    throw new Error(`Example "${key}" was not found under src/examples`)
  }
  return example
}

export function hasExample(key: string): boolean {
  return Boolean(registry[key])
}

export const exampleKeys = Object.keys(registry).sort()
