import { useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import '@alucpro/ming-ui-core/prose.css'
import { Button, ListRow, Notice, SearchField, Toolbar } from '@alucpro/ming-ui-react'
import './app.css'

type Task = { id: string; title: string; meta: string; status: string }

const TASKS: Task[] = [
  { id: 't1', title: 'Check backup snapshot', meta: '24 Dec · 09:20', status: 'Done' },
  { id: 't2', title: 'Review release checklist', meta: '24 Dec · 10:05', status: 'Queued' },
  { id: 't3', title: 'Rotate storage keys', meta: '23 Dec · 18:40', status: 'Failed' },
  { id: 't4', title: 'Check R2 usage', meta: '23 Dec · 16:10', status: 'Done' },
  { id: 't5', title: 'Check image access lock', meta: '22 Dec · 11:00', status: 'Paused' },
  { id: 't6', title: 'Write weekly notes', meta: '21 Dec · 20:00', status: 'Done' },
]

function App() {
  const search = useRef<HTMLInputElement>(null)
  const refreshButton = useRef<HTMLButtonElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)
  const [loading, setLoading] = useState(false)
  const [refreshFailed, setRefreshFailed] = useState(false)
  const [loadedAt, setLoadedAt] = useState('24 Dec 10:24:00')

  async function refresh() {
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 40))
    setRefreshFailed(offline)
    if (!offline) setLoadedAt('24 Dec 10:25:00')
    setLoading(false)
  }

  async function retry() {
    await refresh()
    // The retry button disappears on success. Respect anyone who already moved on.
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) refreshButton.current?.focus()
    })
  }

  function clearSearch() {
    setQuery('')
    search.current?.focus()
  }

  const needle = query.trim().toLowerCase()
  const visible = TASKS.filter(task => (task.title + ' ' + task.id).toLowerCase().includes(needle))
  const current = visible.find(task => task.id === selected)

  return (
    <main className="task-app">
      <header>
        <h1>Task board</h1>
        <p>Last checked {loadedAt}</p>
      </header>
      <Toolbar
        leading={
          <SearchField ref={search} label="Search by task name or ID" placeholder="Task name or ID"
            value={query} onValueChange={setQuery} />
        }
        actions={<>
          <Button ref={refreshButton} variant="primary" busy={loading} busyLabel="Refreshing…" onClick={refresh}>Refresh</Button>
          <Button disabled={loading} onClick={() => setOffline(value => !value)}>{offline ? 'Go online' : 'Go offline'}</Button>
        </>}
      />
      {refreshFailed && (
        <Notice
          kind={offline ? 'error' : 'status'}
          message={offline ? 'You’re offline. You can still search this list.' : 'Back online. The list hasn’t updated yet.'}
          action="Retry"
          disabled={offline || loading}
          onAction={retry}
        />
      )}
      {!refreshFailed && (
        <p role="status">
          {visible.length ? (visible.length === 1 ? '1 task' : visible.length + ' tasks') : (
            <>No matching tasks. <Button onClick={clearSearch}>Clear search</Button></>
          )}
        </p>
      )}
      <ul id="tasks">
        {visible.map(task => (
          <ListRow key={task.id} title={task.title} meta={task.meta} trailing={task.status}
            disabled={loading} onActivate={() => setSelected(task.id)} />
        ))}
      </ul>
      {current && <p role="status">Selected: {current.title} ({current.id})</p>}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
