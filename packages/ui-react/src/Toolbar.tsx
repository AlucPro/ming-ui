import type { ReactNode } from 'react'

export type ToolbarProps = {
  leading?: ReactNode
  actions?: ReactNode
  sticky?: boolean
  className?: string
  children?: ReactNode
}

/**
 * Left group for filters/state, right group for actions. Groups use display:contents so
 * wrapping and reading order match a flat row while DOM order stays leading → actions.
 */
export function Toolbar({ leading, actions, sticky = false, className, children }: ToolbarProps) {
  return (
    <div className={['ming-toolbar', sticky ? 'ming-toolbar--sticky' : '', className].filter(Boolean).join(' ')}>
      <div className="ming-toolbar-leading">{leading}</div>
      <div className="ming-toolbar-actions">{actions}</div>
      {children}
    </div>
  )
}
