import { useState } from 'react'
import { Button, EmptyState, FilterGroup } from '@alucpro/ming-ui-react'

const REASONS = [
  { value: 'empty', label: 'Empty library' },
  { value: 'filtered', label: 'No matches' },
]

export default function EmptyStateExample() {
  const [reason, setReason] = useState('empty')
  const [actions, setActions] = useState(0)

  return (
    <div className="docs-example-stack">
      <FilterGroup label="Empty state reason" items={REASONS} value={reason} onChange={setReason} />
      {reason === 'empty' ? (
        <EmptyState
          reason="empty"
          message="No posts yet. Your first draft starts here."
          action={<Button variant="primary" onClick={() => setActions((n) => n + 1)}>+ New post</Button>}
        />
      ) : (
        <EmptyState
          reason="filtered"
          message="No posts match these filters."
          action={<Button variant="plain" onClick={() => setActions((n) => n + 1)}>Clear search</Button>}
        />
      )}
      <output className="docs-output" data-testid="empty-state-actions">action clicks: {actions}</output>
    </div>
  )
}
