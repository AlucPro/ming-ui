import { useRef, useState } from 'react'
import { Button, Dialog } from '@alucpro/ming-ui-react'

export default function DialogExample() {
  const [discardOpen, setDiscardOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [closeCalls, setCloseCalls] = useState(0)
  const [historyCloseCalls, setHistoryCloseCalls] = useState(0)
  const [kept, setKept] = useState(0)
  const [discarded, setDiscarded] = useState(0)
  const [last, setLast] = useState('—')
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <div className="docs-example-stack">
      <div className="docs-row-actions">
        <Button variant="danger" onClick={() => setDiscardOpen(true)}>Discard draft…</Button>
        <Button variant="plain" onClick={() => setHistoryOpen(true)}>Open version history</Button>
      </div>

      <Dialog
        open={discardOpen}
        title="Discard draft?"
        onClose={() => {
          setCloseCalls((n) => n + 1)
          setDiscardOpen(false)
          setLast('closed by Esc or the Close button')
        }}
        initialFocus={cancelRef}
        actions={
          <>
            <Button
              ref={cancelRef}
              variant="plain"
              onClick={() => {
                setDiscardOpen(false)
                setKept((n) => n + 1)
                setLast('kept editing')
              }}
            >
              Keep editing
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setDiscardOpen(false)
                setDiscarded((n) => n + 1)
                setLast('discarded')
              }}
            >
              Discard draft
            </Button>
          </>
        }
      >
        <p>Your unsaved edits will be removed. This demo only simulates the choice; nothing is saved or deleted.</p>
        <p className="docs-meta">Keep editing receives initial focus; Tab and Shift+Tab stay inside the dialog.</p>
      </Dialog>

      <Dialog
        open={historyOpen}
        title="Version history"
        className="ming-dialog--wide"
        onClose={() => {
          setHistoryCloseCalls((n) => n + 1)
          setHistoryOpen(false)
          setLast('history closed')
        }}
        actions={
          <Button
            variant="plain"
            onClick={() => {
              setHistoryOpen(false)
              setLast('history closed with Back to editor')
            }}
          >
            Back to editor
          </Button>
        }
      >
        <ul className="docs-plain-list">
          <li>v3 · 10:24 · current</li>
          <li>v2 · 10:02 · autosave</li>
          <li>v1 · 09:41 · draft created</li>
        </ul>
      </Dialog>

      <output className="docs-output" data-testid="dialog-state">
        discard onClose calls: {closeCalls} · kept: {kept} · discarded: {discarded} · history Close/Esc calls: {historyCloseCalls} · last: {last}
      </output>
    </div>
  )
}
