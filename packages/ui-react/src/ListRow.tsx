import type { ReactNode } from 'react'

type Common = {
  title: ReactNode
  meta?: ReactNode
  trailing?: ReactNode
  disabled?: boolean
  className?: string
  lang?: string
}

export type ListRowProps = Common & (
  | { href: string; onActivate?: never; target?: string; rel?: string }
  | { href?: never; onActivate: () => void; target?: never; rel?: never }
  | { href?: never; onActivate?: never; target?: never; rel?: never }
)

/**
 * One list row. `href` renders a real link (archive layout); `onActivate` renders one full-row
 * button (admin layout); the two are mutually exclusive and never nested.
 */
export function ListRow({ title, meta, trailing, href, onActivate, disabled, className, lang, target, rel }: ListRowProps) {
  if (typeof onActivate === 'function') {
    return (
      <li className={['ming-row', 'ming-row--action', className].filter(Boolean).join(' ')}>
        <button type="button" className="ming-row-button" disabled={disabled} onClick={onActivate}>
          <span className="ming-row-title" lang={lang}>
            {title}
            {meta != null && <small className="ming-row-meta">{meta}</small>}
          </span>
          {trailing != null && <span className="ming-row-trailing">{trailing}</span>}
        </button>
      </li>
    )
  }
  const content = (
    <>
      {meta != null && <span className="ming-row-meta">{meta}</span>}
      {href != null
        ? <a className="ming-link ming-row-title" href={href} lang={lang} target={target} rel={rel}>{title}</a>
        : <span className="ming-row-title" lang={lang}>{title}</span>}
      {trailing != null && <span className="ming-row-trailing">{trailing}</span>}
    </>
  )
  return <li className={['ming-row', className].filter(Boolean).join(' ')}>{content}</li>
}
