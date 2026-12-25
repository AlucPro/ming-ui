import { useState } from 'react'
import { FilterGroup, Notice } from '@alucpro/ming-ui-react'

const MODES = [
  { value: 'status', label: 'Status' },
  { value: 'status-action', label: 'Status + action' },
  { value: 'error', label: 'Error + retry' },
  { value: 'error-unpaired', label: 'Error, no handler' },
]

export default function NoticeExample() {
  const [mode, setMode] = useState('status')
  const [retries, setRetries] = useState(0)
  const [views, setViews] = useState(0)

  return (
    <div className="docs-example-stack">
      <FilterGroup label="Notice state" items={MODES} value={mode} onChange={setMode} />
      {mode === 'status' && (
        <Notice kind="status" message="Draft saved. Your changes are in the local demo list." />
      )}
      {mode === 'status-action' && (
        <Notice
          kind="status"
          message="Export finished. The file contains 24 rows."
          action="View log"
          onAction={() => setViews((n) => n + 1)}
        />
      )}
      {mode === 'error' && (
        <Notice
          kind="error"
          message={`Offline. Showing results from 10:24. Retry attempts: ${retries}.`}
          action="Retry"
          onAction={() => setRetries((n) => n + 1)}
        />
      )}
      {mode === 'error-unpaired' && (
        <Notice
          kind="error"
          message="Couldn't load posts. Check your connection and try again."
          action="Retry"
        />
      )}
      <output className="docs-output" data-testid="notice-state">
        retry clicks: {retries} · log views: {views}
      </output>
    </div>
  )
}
