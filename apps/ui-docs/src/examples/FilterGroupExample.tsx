import { useState } from 'react'
import { Button, FilterGroup } from '@alucpro/ming-ui-react'

const GROUPS = [
  { value: 'posts', label: 'Posts' },
  { value: 'private', label: 'Private' },
  { value: 'trash', label: 'Trash' },
]

const DISABLED_GROUPS = [
  { value: 'all', label: 'All items' },
  { value: 'drafts', label: 'Drafts' },
]

export default function FilterGroupExample() {
  const [group, setGroup] = useState('posts')
  const [changes, setChanges] = useState(0)
  const [last, setLast] = useState('—')

  return (
    <div className="docs-example-stack">
      <FilterGroup
        label="Post groups"
        items={GROUPS}
        value={group}
        onChange={(value) => {
          setGroup(value)
          setChanges((n) => n + 1)
          setLast(value)
        }}
      />
      <output className="docs-output" data-testid="filter-state">
        value: {group} · onChange calls: {changes} · last: {last}
      </output>
      <div className="docs-row-actions">
        <Button variant="plain" onClick={() => setGroup('trash')}>Set value to Trash from outside</Button>
      </div>
      <FilterGroup
        label="Archived groups (disabled)"
        items={DISABLED_GROUPS}
        value="all"
        onChange={() => {}}
        disabled
      />
    </div>
  )
}
