import { useState } from 'react'
import { Button } from '@alucpro/ming-ui-react'

export default function ButtonExample() {
  const [saves, setSaves] = useState(0)
  const [previews, setPreviews] = useState(0)
  const [deletes, setDeletes] = useState(0)
  const [submits, setSubmits] = useState(0)
  const [plainClicks, setPlainClicks] = useState(0)
  const [publishing, setPublishing] = useState(false)
  const [publishClicks, setPublishClicks] = useState(0)

  return (
    <div className="docs-example-stack">
      <div className="docs-row-actions" role="group" aria-label="Button variants">
        <Button variant="primary" onClick={() => setSaves((n) => n + 1)}>Save draft</Button>
        <Button variant="plain" onClick={() => setPreviews((n) => n + 1)}>Preview</Button>
        <Button variant="danger" onClick={() => setDeletes((n) => n + 1)}>Delete draft</Button>
        <Button disabled>Unavailable</Button>
      </div>
      <output className="docs-output" data-testid="button-counts">
        Save draft: {saves} · Preview: {previews} · Delete draft: {deletes}
      </output>

      <div className="docs-row-actions" role="group" aria-label="Busy state">
        <Button variant="primary" busy={publishing} busyLabel="Publishing…" onClick={() => { setPublishClicks((n) => n + 1); setPublishing(true) }}>
          Publish
        </Button>
        <Button variant="plain" onClick={() => setPublishing(false)} disabled={!publishing}>
          Finish publishing
        </Button>
        <span className="docs-meta" data-testid="publish-state">
          {publishing ? 'Busy: publish is locked' : 'Idle'} · accepted clicks: {publishClicks}
        </span>
      </div>

      <form className="docs-row-actions" aria-label="Default type demo" onSubmit={(event) => { event.preventDefault(); setSubmits((n) => n + 1) }}>
        <Button variant="plain" onClick={() => setPlainClicks((n) => n + 1)}>No type (must not submit)</Button>
        <Button type="submit" variant="primary">Submit form</Button>
        <output className="docs-output" data-testid="form-counts">
          submits: {submits} · plain clicks: {plainClicks}
        </output>
      </form>
    </div>
  )
}
