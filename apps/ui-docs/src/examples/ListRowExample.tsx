import { useState } from 'react'
import { ListRow } from '@alucpro/ming-ui-react'

export default function ListRowExample() {
  const [activated, setActivated] = useState('—')
  const [count, setCount] = useState(0)

  return (
    <div className="docs-example-stack">
      <ul className="ming-rows" aria-label="ListRow examples">
        <ListRow
          href="#example"
          title="Designing a quiet reading list"
          meta="2026-11-02"
          trailing="Reading"
        />
        <ListRow
          title="Check backup integrity"
          meta="10:24"
          trailing="Failed"
          onActivate={() => {
            setActivated('Check backup integrity')
            setCount((n) => n + 1)
          }}
        />
        <ListRow
          title="Rotate archive keys"
          meta="10:20"
          trailing="Queued"
          onActivate={() => setActivated('should not fire')}
          disabled
        />
        <ListRow
          title="A very long unbroken task name that wraps cleanly without pushing the status out of the window"
          meta="09:58"
          trailing="Completed"
          onActivate={() => {
            setActivated('long title')
            setCount((n) => n + 1)
          }}
        />
      </ul>
      <output className="docs-output" data-testid="listrow-state">
        activated: {activated} · count: {count}
      </output>
    </div>
  )
}
