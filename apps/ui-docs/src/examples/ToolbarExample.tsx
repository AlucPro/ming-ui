import { useState } from 'react'
import { Button, FilterGroup, Toolbar } from '@alucpro/ming-ui-react'

const VIEWS = [
  { value: 'all', label: 'All items' },
  { value: 'drafts', label: 'Drafts' },
]

export default function ToolbarExample() {
  const [view, setView] = useState('all')
  const [saved, setSaved] = useState(0)
  const [previewed, setPreviewed] = useState(0)
  const [sticky, setSticky] = useState(false)

  return (
    <div className="docs-example-stack">
      <label className="docs-check">
        <input type="checkbox" checked={sticky} onChange={(event) => setSticky(event.target.checked)} />
        Sticky toolbar (scroll inside the box below)
      </label>
      <div className="docs-scroll-box" data-testid="toolbar-scroll" role="region" aria-label="Toolbar scroll demo" tabIndex={0}>
        <Toolbar
          sticky={sticky}
          leading={<FilterGroup label="Editor view" items={VIEWS} value={view} onChange={setView} />}
          actions={
            <>
              <Button variant="plain" onClick={() => setPreviewed((n) => n + 1)}>Preview</Button>
              <Button variant="primary" onClick={() => setSaved((n) => n + 1)}>Save draft</Button>
            </>
          }
        />
        <div className="docs-filler" aria-hidden="true">
          <p>Scroll this region. The toolbar stays above the text only when Sticky is on.</p>
          <p>Filler line 2 — the DOM order stays filters then actions regardless of wrapping.</p>
          <p>Filler line 3.</p>
          <p>Filler line 4.</p>
          <p>Filler line 5.</p>
          <p>Filler line 6.</p>
          <p>Filler line 7.</p>
        </div>
      </div>
      <output className="docs-output" data-testid="toolbar-state">
        view: {view} · preview: {previewed} · save: {saved} · sticky: {sticky ? 'on' : 'off'}
      </output>
    </div>
  )
}
