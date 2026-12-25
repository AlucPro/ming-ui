import type { ReactNode } from 'react'

export type EmptyStateProps = {
  /** "empty" for a truly empty library, "filtered" when filters/search hide existing items. */
  reason?: 'empty' | 'filtered'
  message: ReactNode
  /** Optional action slot, e.g. a Button or link. */
  action?: ReactNode
  className?: string
  id?: string
  hidden?: boolean
}

export function EmptyState({ reason = 'empty', message, action, className, id, hidden }: EmptyStateProps) {
  return (
    <p
      id={id}
      className={['ming-empty', className].filter(Boolean).join(' ')}
      data-reason={reason}
      hidden={hidden}
    >
      {message}
      {action != null && <span className="ming-empty-action">{action}</span>}
    </p>
  )
}
