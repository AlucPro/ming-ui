import { Children, cloneElement, isValidElement, useEffect, useId, useRef } from 'react'
import type { DialogHTMLAttributes, ReactElement, ReactNode, RefObject } from 'react'

export type DialogProps = Omit<DialogHTMLAttributes<HTMLDialogElement>, 'title' | 'open' | 'onClose' | 'onCancel' | 'children'> & {
  /** Visible heading and accessible name (a string or a custom node such as a back button). */
  title: ReactNode
  open: boolean
  /** Called once for user and native dialog closes; not called for external open=false. */
  onClose: () => void
  /** Element focused when the dialog opens; defaults to [autofocus], then the first focusable (Close). */
  initialFocus?: RefObject<HTMLElement | null>
  /** Fallback element if the trigger is gone when the dialog closes (e.g. the row was removed). */
  returnFocus?: RefObject<HTMLElement | null>
  actions?: ReactNode
  children?: ReactNode
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** React consumes autoFocus without leaving an attribute; mirror it to data-autofocus so the dialog can find it. */
function markAutoFocus(node: ReactNode): ReactNode {
  return Children.map(node, child => {
    if (!isValidElement(child)) return child
    const props = child.props as Record<string, unknown>
    const children = props.children !== undefined ? markAutoFocus(props.children as ReactNode) : undefined
    if (props.autoFocus || children !== props.children) {
      const next: Record<string, unknown> = {}
      if (props.autoFocus && !('data-autofocus' in props)) next['data-autofocus'] = ''
      if (children !== undefined && children !== props.children) next.children = children
      if (Object.keys(next).length) return cloneElement(child as ReactElement<Record<string, unknown>>, next)
    }
    return child
  })
}

function focusable(dialog: HTMLDialogElement) {
  return [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(el => el.getClientRects().length > 0 && !el.hasAttribute('inert'))
}

/**
 * Native <dialog> modal. Focus is moved inside on open, Tab/Shift+Tab loop, and focus returns to
 * the trigger (or `returnFocus`) when closed. Destructive confirmations should place Cancel first
 * or pass `initialFocus` to it; the built-in Close button is the default first stop.
 */
export function Dialog({
  title, open, onClose, initialFocus, returnFocus, actions, children, className, ...rest
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const closingRef = useRef(false)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const returnFocusRef = useRef(returnFocus)
  returnFocusRef.current = returnFocus
  const titleId = useId()
  const providedLabel = typeof rest['aria-label'] === 'string' && rest['aria-label'].length > 0 ? rest['aria-label'] : undefined
  const ariaLabel = providedLabel ?? (typeof title === 'string' ? title : undefined)

  function focusableTarget(el: HTMLElement | null | undefined): HTMLElement | null {
    if (!el || !el.isConnected) return null
    if (el.tagName === 'BODY' || el.hasAttribute('disabled') || el.closest('[inert]')) return null
    if (el.getClientRects().length === 0) return null
    // Negative tabindex is intentional for programmatic return targets such as a heading (tabIndex=-1).
    return el
  }

  function scheduleRestore() {
    // Contract order: original trigger when it still exists/focusable, otherwise the caller's returnFocus fallback.
    // Wait one macrotask so the parent can re-render and unmount this dialog before focus returns.
    const fallback = returnFocusRef.current?.current ?? null
    const trigger = triggerRef.current
    setTimeout(() => {
      if (dialogRef.current?.open || document.querySelector('dialog[open]:modal')) return
      const target = focusableTarget(trigger) ?? focusableTarget(fallback)
      target?.focus()
    }, 0)
  }

  function closeOnce() {
    if (closingRef.current) return
    closingRef.current = true
    const dialog = dialogRef.current
    onCloseRef.current?.()
    if (dialog?.open) dialog.close()
    scheduleRestore()
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onCancel = (event: Event) => {
      event.preventDefault()
      closeOnce()
    }
    // Native form submission (method="dialog") bypasses the Close button.
    // Ignore queued close events from an earlier open/close cycle.
    const onNativeClose = () => { if (!dialog.open) closeOnce() }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const items = focusable(dialog)
      if (!items.length) {
        event.preventDefault()
        dialog.focus()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement as HTMLElement | null
      if (event.shiftKey) {
        if (active === first || !active || !dialog.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !active || !dialog.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }
    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('close', onNativeClose)
    dialog.addEventListener('keydown', onKeyDown)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('close', onNativeClose)
      dialog.removeEventListener('keydown', onKeyDown)
      if (dialog.open) {
        dialog.close()
        scheduleRestore()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      closingRef.current = false
      if (!dialog.open) {
        const active = document.activeElement
        triggerRef.current = active instanceof HTMLElement ? active : null
        dialog.showModal()
        const preferred = initialFocus?.current
        const target = preferred && preferred.isConnected
          ? preferred
          : dialog.querySelector<HTMLElement>('[autofocus], [data-autofocus]') ?? focusable(dialog)[0] ?? dialog
        if (target === dialog && !dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1')
        requestAnimationFrame(() => { if (dialog.open) target.focus() })
      }
    } else if (dialog.open) {
      closingRef.current = true
      dialog.close()
      scheduleRestore()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialFocus])

  return (
    <dialog
      {...rest}
      ref={dialogRef}
      className={['ming-dialog', className].filter(Boolean).join(' ')}
      aria-label={ariaLabel}
      aria-labelledby={providedLabel ? undefined : titleId}
    >
      <div className="ming-dialog-head">
        <h2 className="ming-dialog-title" id={providedLabel ? undefined : titleId}>{title}</h2>
        <button type="button" className="ming-dialog-close" aria-label="Close" onClick={closeOnce}>Close</button>
      </div>
      {markAutoFocus(children)}
      {actions != null && <div className="ming-dialog-actions">{markAutoFocus(actions)}</div>}
    </dialog>
  )
}
