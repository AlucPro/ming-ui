import { forwardRef, useRef } from 'react'
import type { ChangeEvent, CompositionEvent, InputHTMLAttributes } from 'react'

export type SearchFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'onChange' | 'aria-label'
> & {
  /** Accessible name of the search input (never rely on placeholder alone). */
  label: string
  value: string
  onValueChange: (value: string) => void
  /** Extra notification fired once when the user clears a non-empty field. */
  onClear?: () => void
  /** Called when IME composition starts/ends; callers can defer remote queries while composing. */
  onCompositionChange?: (composing: boolean) => void
}

export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { label, value, onValueChange, onClear, onCompositionChange, disabled, className, onCompositionStart, onCompositionEnd, ...rest },
  ref,
) {
  const composingRef = useRef(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const next = event.target.value
    const composing = composingRef.current || (event.nativeEvent as InputEvent).isComposing === true
    onValueChange(next)
    if (next === '' && value !== '' && !composing) onClear?.()
  }

  function handleCompositionStart(event: CompositionEvent<HTMLInputElement>) {
    composingRef.current = true
    onCompositionChange?.(true)
    onCompositionStart?.(event)
  }

  function handleCompositionEnd(event: CompositionEvent<HTMLInputElement>) {
    composingRef.current = false
    onCompositionChange?.(false)
    onCompositionEnd?.(event)
  }

  return (
    <input
      {...rest}
      ref={ref}
      type="search"
      className={['ming-search', className].filter(Boolean).join(' ')}
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={handleChange}
      onCompositionStart={handleCompositionStart}
      onCompositionEnd={handleCompositionEnd}
    />
  )
})
