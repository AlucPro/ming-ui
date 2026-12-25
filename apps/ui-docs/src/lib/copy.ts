// Clipboard helper for the docs code viewer. Keeps the focus on the copy
// button, falls back to execCommand when the async Clipboard API is blocked,
// and throws so the UI can ask the reader to select the code manually.

export async function copyText(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // fall through to the legacy path (permissions, insecure context, …)
    }
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.setAttribute('aria-hidden', 'true')
  area.style.position = 'fixed'
  area.style.top = '0'
  area.style.left = '-9999px'
  area.style.opacity = '0'
  document.body.appendChild(area)
  const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
  try {
    area.select()
    area.setSelectionRange(0, area.value.length)
    const ok = typeof document.execCommand === 'function' && document.execCommand('copy')
    if (!ok) throw new Error('execCommand copy was rejected')
  } finally {
    area.remove()
    previous?.focus({ preventScroll: true })
  }
}
