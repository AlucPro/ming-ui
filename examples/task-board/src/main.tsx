import { useState } from 'react'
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
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [loadedAt, setLoadedAt] = useState('24 Dec 10:24:00')
  const [tasks, setTasks] = useState(TASKS)

  async function refresh() {
    setLoading(true)
    await new Promise(resolve => setTimeout(resolve, 40))
    if (offline) {
      setError('Connection lost. Check the API and retry.')
      setLoading(false)
      return
    }
    setTasks(TASKS)
    setLoadedAt('24 Dec 10:25:00')
    setError('')
    setLoading(false)
  }

  const needle = query.trim().toLowerCase()
  const visible = tasks.filter(task => (task.title + ' ' + task.id).toLowerCase().includes(needle))

  return (
    <main className="task-app">
      <header>
        <h1>Task board</h1>
        <p>Ming UI consumer example · Last checked {loadedAt}</p>
      </header>
      <Toolbar
        leading={<SearchField label="Search tasks" value={query} onValueChange={setQuery} placeholder="Search tasks" />}
        actions={<>
          <Button variant="primary" disabled={loading} busy={loading} busyLabel="Refreshing…" onClick={refresh}>Refresh</Button>
          <Button onClick={() => setOffline(value => !value)}>{offline ? 'Go online' : 'Go offline'}</Button>
        </>}
      />
      {error && <Notice kind="error" message={error} action="Retry" onAction={refresh} />}
      {!error && <p role="status">{visible.length ? `${visible.length} tasks` : 'No matching tasks.'}</p>}
      <ul id="tasks">
        {visible.map(task => (
          <ListRow key={task.id} title={task.title} meta={task.meta} trailing={task.status}
            disabled={loading} onActivate={() => setSelected(task.id)} />
        ))}
      </ul>
      {selected && <p role="status">Selected: {selected}</p>}
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
