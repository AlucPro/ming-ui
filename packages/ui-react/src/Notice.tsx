import type { ReactNode } from 'react'

export type NoticeProps = {
  kind?: 'status' | 'error'
  message: ReactNode
  /** Optional action label; pair with onAction. */
  action?: string
  onAction?: () => void
  disabled?: boolean
  className?: string
  id?: string
  children?: ReactNode
}

export function Notice({ kind = 'status', message, action, onAction, disabled, className, id, children }: NoticeProps) {
  return (
    <p
      id={id}
      className={['ming-notice', `ming-notice--${kind}`, className].filter(Boolean).join(' ')}
      role={kind === 'error' ? 'alert' : 'status'}
    >
      {message}
      {action != null && onAction && (
        <>
          {' '}
          <button
            type="button"
            className="ming-notice-action"
            disabled={disabled}
            onClick={onAction}
          >
            {action}
          </button>
        </>
      )}
      {children != null && <>{' '}{children}</>}
    </p>
  )
}
