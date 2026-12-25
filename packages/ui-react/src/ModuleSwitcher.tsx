import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'

export type ModuleLink = { id: string; label: ReactNode; href: string }

export type ModuleSwitcherProps = {
  /** Accessible name of the trigger, e.g. "Writing, switch module". */
  label: string
  /** Id of the current module in `links`. */
  current: string
  links: ModuleLink[]
  onOpenChange?: (open: boolean) => void
  /** Accessible name of the menu; defaults to "Modules". */
  menuLabel?: string
  className?: string
}

export function ModuleSwitcher({ label, current, links, onOpenChange, menuLabel = 'Modules', className }: ModuleSwitcherProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const rawId = useId()
  const menuId = 'ming-modules-' + rawId.replace(/[^A-Za-z0-9_-]/g, '')
  const previousOpen = useRef(open)
  const currentLink = links.find(link => link.id === current)
  const currentLabel = currentLink?.label ?? current

  useEffect(() => {
    if (previousOpen.current === open) return
    previousOpen.current = open
    onOpenChange?.(open)
  }, [open, onOpenChange])

  useEffect(() => {
    if (!open) return
    function outside(event: Event) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])

  function close(refocus: boolean) {
    setOpen(false)
    if (refocus) triggerRef.current?.focus()
  }

  return (
    <div
      ref={rootRef}
      className={['ming-modules', className].filter(Boolean).join(' ')}
      onKeyDown={event => {
        if (open && event.key === 'Escape') {
          event.preventDefault()
          event.stopPropagation()
          close(true)
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="ming-modules-trigger"
        aria-label={label}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen(value => !value)}
      >
        {currentLabel}{' '}
        <span className="ming-modules-arrow" aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      <nav id={menuId} aria-label={menuLabel} hidden={!open}>
        {links.map(link => {
          const isCurrent = link.id === current
          return (
            <a
              key={link.id}
              href={link.href}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={event => {
                if (isCurrent) {
                  event.preventDefault()
                  close(true)
                } else {
                  setOpen(false)
                }
              }}
            >
              {link.label}{isCurrent && <span aria-hidden="true">✓</span>}
            </a>
          )
        })}
      </nav>
    </div>
  )
}
