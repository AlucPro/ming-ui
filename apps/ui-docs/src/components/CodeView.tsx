import { useCallback, useEffect, useRef, useState } from 'react'
import { copyText } from '../lib/copy'
import { useI18n } from '../lib/i18n'

interface CodeViewProps {
  code: string
  /** Short label shown in the bar, e.g. a file name or language. */
  label: string
  /** Used in data-testid and the copy button's accessible name. */
  name?: string
  /** Optional id applied to the <pre>, useful as a code-region label. */
  preId?: string
}

type CopyState = 'idle' | 'copied' | 'failed'

/**
 * Docs-only code viewer: label + Copy button + scrollable <pre><code>.
 * The <pre> is focusable so horizontal scrolling works from the keyboard and
 * only this region scrolls. Feedback is announced through role="status".
 */
export default function CodeView({ code, label, name, preId }: CodeViewProps) {
  const { pick } = useI18n()
  const [state, setState] = useState<CopyState>('idle')
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  const onCopy = useCallback(() => {
    void (async () => {
      try {
        await copyText(code)
        setState('copied')
      } catch {
        setState('failed')
      }
      if (timer.current !== null) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setState('idle'), 2400)
    })()
  }, [code])

  const testId = name ? `code-${name}` : 'code'

  return (
    <div className="docs-code" data-code-view={name ?? label}>
      <div className="docs-code-bar">
        <span className="docs-code-lang">{label}</span>
        <button
          type="button"
          className="docs-copy"
          data-copy-button={name ?? label}
          data-copied={state === 'copied' ? 'true' : 'false'}
          aria-label={pick(`复制代码：${label}`, `Copy code: ${label}`)}
          onClick={onCopy}
        >
          {state === 'copied'
            ? pick('✓ 已复制', '✓ Copied')
            : state === 'failed'
              ? pick('复制失败，请手动选择', 'Copy failed — select manually')
              : pick('复制代码', 'Copy')}
        </button>
      </div>
      <pre
        className="docs-pre"
        id={preId}
        data-testid={testId}
        tabIndex={0}
        aria-label={pick(`${label} 代码`, `${label} code`)}
      >
        <code>{code}</code>
      </pre>
      <span className="docs-sr-only" role="status" aria-live="polite">
        {state === 'copied'
          ? pick('代码已复制到剪贴板', 'Code copied to clipboard')
          : state === 'failed'
            ? pick('复制失败，请手动选择代码文本', 'Copy failed — please select the code manually')
            : ''}
      </span>
    </div>
  )
}
