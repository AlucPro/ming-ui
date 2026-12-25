import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant = 'plain' | 'primary' | 'danger'

export type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> & {
  /** Visual role. Only one primary action is recommended per group. */
  variant?: ButtonVariant
  /** Locks the button while an action is in progress. */
  busy?: boolean
  /** Optional in-progress label; falls back to the children. */
  busyLabel?: ReactNode
  /** Defaults to "button"; pass "submit" explicitly inside forms. */
  type?: 'button' | 'submit' | 'reset'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({
  variant = 'plain', busy = false, busyLabel, disabled, type = 'button',
  className, children, ...rest
}, ref) {
  const classes = ['ming-button', `ming-button--${variant}`, className].filter(Boolean).join(' ')
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      className={classes}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
    >
      {busy && busyLabel != null ? busyLabel : children}
    </button>
  )
})
