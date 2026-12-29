import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export type DocsLocale = 'zh-CN' | 'en'

const COOKIE_NAME = 'aluc_ui'
const COOKIE_MAX_AGE = 31536000
const DEFAULT_LOCALE: DocsLocale = 'zh-CN'

function resolveParentDomain(hostname: string): string {
  const share = (import.meta.env as Record<string, unknown>).VITE_UI_LOCALE_SHARE_PARENT
  if (share !== 'true') return ''
  const host = hostname.trim().toLowerCase().replace(/\.$/, '')
  if (!host || host === 'localhost' || /^\d+(?:\.\d+){3}$/.test(host) || host.includes(':')) return ''
  const labels = host.split('.')
  return labels.length >= 3 ? labels.slice(-2).join('.') : ''
}

function isLocale(value: unknown): value is DocsLocale {
  return value === 'zh-CN' || value === 'en'
}

export function readLocaleCookie(): DocsLocale | null {
  try {
    const raw = document.cookie
    if (!raw) return null
    for (const part of raw.split(';')) {
      const idx = part.indexOf('=')
      if (idx === -1) continue
      if (part.slice(0, idx).trim() !== COOKIE_NAME) continue
      const val = decodeURIComponent(part.slice(idx + 1).trim())
      if (isLocale(val)) return val
    }
  } catch {
    // Ignore cookie access errors when storage is restricted.
  }
  return null
}

export function writeLocaleCookie(locale: DocsLocale): void {
  try {
    const domain = resolveParentDomain(window.location.hostname)
    const secure = Boolean(domain) || window.location.protocol === 'https:'
    const parts = [`${COOKIE_NAME}=${encodeURIComponent(locale)}`]
    if (domain) parts.push(`Domain=${domain}`)
    parts.push('Path=/')
    if (secure) parts.push('Secure')
    parts.push('SameSite=Lax')
    parts.push(`Max-Age=${COOKIE_MAX_AGE}`)
    document.cookie = parts.join('; ')
  } catch {
    // Ignore cookie write errors; in-memory state still updates the current page.
  }
}

export function detectInitialLocale(): DocsLocale {
  if (typeof document === 'undefined') return DEFAULT_LOCALE
  return readLocaleCookie() ?? DEFAULT_LOCALE
}

interface I18nContextValue {
  locale: DocsLocale
  setLocale: (next: DocsLocale) => void
  toggleLocale: () => void
  pick: <T>(zh: T, en: T) => T
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  toggleLocale: () => {},
  pick: (zh) => zh,
})

const PAGE_TITLES: Record<string, { zh: string; en: string }> = {
  home: { zh: 'Ming UI · 组件与阅读主题', en: 'Ming UI · Components & reading theme' },
  start: { zh: '快速开始 · Ming UI', en: 'Quick start · Ming UI' },
  foundations: { zh: '主题基础 · Ming UI', en: 'Foundations · Ming UI' },
  components: { zh: '组件目录 · Ming UI', en: 'Components · Ming UI' },
  patterns: { zh: '交互示例 · Ming UI', en: 'Patterns · Ming UI' },
  ai: { zh: 'AI 指南 · Ming UI', en: 'AI guide · Ming UI' },
  versions: { zh: '版本记录 · Ming UI', en: 'Versions · Ming UI' },
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<DocsLocale>(detectInitialLocale)

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dataset.uiLocale = locale
    const page = document.body.dataset.page ?? 'home'
    const entry = PAGE_TITLES[page]
    if (entry) {
      document.title = locale === 'en' ? entry.en : entry.zh
    }
  }, [locale])

  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return
      const cookie = readLocaleCookie()
      if (cookie && cookie !== locale) {
        setLocaleState(cookie)
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [locale])

  const setLocale = useCallback((next: DocsLocale) => {
    writeLocaleCookie(next)
    setLocaleState(next)
  }, [])

  const toggleLocale = useCallback(() => {
    setLocaleState((current) => {
      const next: DocsLocale = current === 'zh-CN' ? 'en' : 'zh-CN'
      writeLocaleCookie(next)
      return next
    })
  }, [])

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      toggleLocale,
      pick: (zh, en) => (locale === 'en' ? en : zh),
    }),
    [locale, setLocale, toggleLocale],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  return useContext(I18nContext)
}
