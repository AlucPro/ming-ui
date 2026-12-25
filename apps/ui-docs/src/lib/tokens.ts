// Reads the flattened tokens.json (the public semantic source exported by
// @alucpro/ming-ui-core) without assuming one fixed nesting shape. The docs page uses
// the values it finds for palette swatches and contrast pairs; tests compare
// them with the actual computed CSS variables.

export type FlatTokens = Record<string, string>

export function flattenTokens(input: unknown): FlatTokens {
  const out: FlatTokens = {}
  const walk = (node: unknown, path: string[]): void => {
    if (typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean') {
      out[path.join('.')] = String(node)
      return
    }
    if (Array.isArray(node)) {
      node.forEach((item, index) => walk(item, [...path, String(index)]))
      return
    }
    if (node && typeof node === 'object') {
      for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
        walk(value, [...path, key])
      }
    }
  }
  walk(input, [])
  return out
}

const COLOR_VALUE = /^(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\))$/

/**
 * Finds the semantic value for a token name such as `surface` or `text-muted`.
 * Accepts shapes like `{ colors: { surface: "#fff" } }`,
 * `{ colors: { textMuted: "#555" } }` (the shipped camelCase keys),
 * `{ color: { surface: { value: "#fff" } } }` or flat `{ surface: "#fff" }`.
 * Kebab-case and camelCase are compared with dashes removed.
 */
export function findToken(flat: FlatTokens, name: string, fallback: string): string {
  const matches: Array<{ path: string; value: string }> = []
  for (const [path, value] of Object.entries(flat)) {
    const segments = path.split('.')
    const wanted = name.replace(/-/g, '').toLowerCase()
    if (!segments.some((segment) => segment.replace(/-/g, '').toLowerCase() === wanted)) continue
    if (/^#|^rgba?\(|^hsla?\(/i.test(value.trim())) {
      matches.push({ path, value: value.trim() })
    }
  }
  if (matches.length === 0) return fallback
  matches.sort((a, b) => {
    const colorA = /color/i.test(a.path) ? 0 : 1
    const colorB = /color/i.test(b.path) ? 0 : 1
    if (colorA !== colorB) return colorA - colorB
    return a.path.length - b.path.length
  })
  return matches[0].value
}

export function extractVersion(tokens: unknown): string | null {
  if (!tokens || typeof tokens !== 'object') return null
  for (const key of ['libraryVersion', 'version', 'packageVersion']) {
    const value = (tokens as Record<string, unknown>)[key]
    if (typeof value === 'string') return value
  }
  const meta = (tokens as Record<string, unknown>).meta
  if (meta && typeof meta === 'object') {
    for (const key of ['libraryVersion', 'version', 'packageVersion']) {
      const value = (meta as Record<string, unknown>)[key]
      if (typeof value === 'string') return value
    }
  }
  return null
}

export const FALLBACK_COLORS: Record<string, string> = {
  surface: '#fff',
  text: '#111',
  'text-muted': '#555',
  'text-meta': '#595955',
  'rule-strong': '#222',
  rule: '#ccc',
  'border-field': '#777',
  'border-field-admin': '#888',
  action: '#181816',
  'on-action': '#fff',
  accent: '#075b80',
  focus: '#075b80',
  'surface-code': '#f4f4f1',
  'surface-hover': '#f5f5f3',
  error: '#8b351a',
  destructive: '#963922',
  'disabled-action': '#666',
  backdrop: '#0006',
}

export function sanitizePreviewValue(value: string): string {
  return value.length > 0 && COLOR_VALUE.test(value) ? value : '—'
}
