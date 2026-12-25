import type { ReactNode } from 'react'

export type FilterItem = { value: string; label?: ReactNode; disabled?: boolean }

export type FilterGroupProps = {
  /** Accessible name for the group, e.g. "Post filters". */
  label: string
  items: FilterItem[]
  value: string
  /** Called on every click, including the already selected item (so the page can clear its query). */
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
  id?: string
}

export function FilterGroup({ label, items, value, onChange, disabled, className, id }: FilterGroupProps) {
  return (
    <div id={id} role="group" aria-label={label} className={['ming-filters', className].filter(Boolean).join(' ')}>
      {items.map(item => (
        <button
          key={item.value}
          type="button"
          className="ming-filter"
          aria-pressed={item.value === value}
          disabled={disabled || item.disabled}
          onClick={() => onChange(item.value)}
        >
          {item.label ?? item.value}
        </button>
      ))}
    </div>
  )
}
