// WCAG 2.x contrast helpers used by /foundations to show measured values
// computed from the real token colours (never hard-coded ratios).

export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

function clampByte(value: number): number {
  return Math.min(255, Math.max(0, Math.round(value)))
}

export function parseColor(input: string): Rgba | null {
  const text = input.trim().toLowerCase()
  const hex = text.match(/^#([0-9a-f]{3,8})$/)
  if (hex) {
    const digits = hex[1]
    const expand = (part: string): number => parseInt(part.length === 1 ? part + part : part, 16)
    if (digits.length === 3 || digits.length === 4) {
      return {
        r: expand(digits[0]),
        g: expand(digits[1]),
        b: expand(digits[2]),
        a: digits.length === 4 ? expand(digits[3]) / 255 : 1,
      }
    }
    if (digits.length === 6 || digits.length === 8) {
      return {
        r: parseInt(digits.slice(0, 2), 16),
        g: parseInt(digits.slice(2, 4), 16),
        b: parseInt(digits.slice(4, 6), 16),
        a: digits.length === 8 ? parseInt(digits.slice(6, 8), 16) / 255 : 1,
      }
    }
    return null
  }
  const rgb = text.match(/^rgba?\(([^)]+)\)$/)
  if (rgb) {
    const parts = rgb[1].split(/[\s,/]+/).filter(Boolean)
    if (parts.length < 3) return null
    const channel = (part: string): number => (part.endsWith('%') ? (parseFloat(part) / 100) * 255 : parseFloat(part))
    return {
      r: clampByte(channel(parts[0])),
      g: clampByte(channel(parts[1])),
      b: clampByte(channel(parts[2])),
      a: parts.length > 3 ? Math.max(0, Math.min(1, parseFloat(parts[3]))) : 1,
    }
  }
  if (text === 'white') return { r: 255, g: 255, b: 255, a: 1 }
  if (text === 'black') return { r: 0, g: 0, b: 0, a: 1 }
  if (text === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
  return null
}

function compositeOver(foreground: Rgba, background: Rgba): Rgba {
  const alpha = foreground.a
  return {
    r: foreground.r * alpha + background.r * (1 - alpha),
    g: foreground.g * alpha + background.g * (1 - alpha),
    b: foreground.b * alpha + background.b * (1 - alpha),
    a: 1,
  }
}

export function relativeLuminance(color: Rgba): number {
  const linear = (channel: number): number => {
    const v = channel / 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  return 0.2126 * linear(color.r) + 0.7152 * linear(color.g) + 0.0722 * linear(color.b)
}

/** WCAG contrast ratio. Translucent foregrounds are composited over the background. */
export function contrastRatio(foreground: string, background: string): number | null {
  const fg = parseColor(foreground)
  const bg = parseColor(background)
  if (!fg || !bg) return null
  const backgroundRgb = bg.a < 1 ? compositeOver(bg, { r: 255, g: 255, b: 255, a: 1 }) : bg
  const foregroundRgb = fg.a < 1 ? compositeOver(fg, backgroundRgb) : fg
  const l1 = relativeLuminance(foregroundRgb)
  const l2 = relativeLuminance(backgroundRgb)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

export function formatRatio(ratio: number | null): string {
  return ratio === null ? '—' : `${ratio.toFixed(2)}:1`
}

export function toHex(color: Rgba): string {
  const part = (channel: number): string => clampByte(channel).toString(16).padStart(2, '0')
  return `#${part(color.r)}${part(color.g)}${part(color.b)}${color.a < 1 ? part(color.a * 255) : ''}`
}
