import { useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Button, Dialog, EmptyState, ListRow, SearchField } from '@alucpro/ming-ui-react'
import { createTasks, filterTasks, TASK_COUNT } from '../data/scenarios'
import type { Task } from '../data/scenarios'
import { VERSION } from '../components/DocsLayout'

const TASKS = createTasks(TASK_COUNT)

const BENCH_SAMPLES = 30
const BENCH_QUERIES = ['', 'e', 'Check', 'a']

interface PerfSample {
  index: number
  query: string
  rows: number
  durationMs: number
}

interface PerfResult {
  schemaVersion: number
  kind: string
  libraryVersion: string
  recordedAt: string
  datasetSize: number
  sampleCount: number
  unit: string
  queries: string[]
  method: string
  device: {
    viewport: { width: number; height: number }
    devicePixelRatio: number
  }
  summary: { minMs: number; p50Ms: number; p95Ms: number; maxMs: number }
  samples: PerfSample[]
  notes: string[]
}

function percentile(values: number[], fraction: number): number {
  const sorted = [...values].sort((a, b) => a - b)
  const index = Math.min(sorted.length - 1, Math.max(0, Math.ceil(fraction * sorted.length) - 1))
  return sorted[index]
}

function round(value: number): number {
  return Math.round(value * 100) / 100
}

/**
 * 1,000 tasks with a real SearchField + ListRow list.
 * Behaviour under test:
 *  - "Check" filters the list for real; Tab from the field reaches the first
 *    result row, Enter opens its detail Dialog, Esc closes it and returns
 *    focus to that same row;
 *  - Compact spacing changes the row rhythm while keeping the row button at
 *    least 44px tall;
 *  - the benchmark performs 30 real filter + render samples over all 1,000
 *    tasks and exposes the raw JSON (device, samples, P95) for download and
 *    for the acceptance test to copy to results/perf-docs.json.
 */
export default function MacosScenario() {
  const [query, setQuery] = useState('')
  const [compact, setCompact] = useState(false)
  const [detailTask, setDetailTask] = useState<Task | null>(null)
  const [benchmarking, setBenchmarking] = useState(false)
  const [perf, setPerf] = useState<PerfResult | null>(null)
  const [perfUrl, setPerfUrl] = useState<string | null>(null)
  const urlRef = useRef<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const rows = useMemo(() => filterTasks(TASKS, query), [query])
  const trimmedQuery = query.trim()
  const failedCount = rows.filter((task) => task.status === 'Failed').length

  useEffect(() => {
    return () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    }
  }, [])

  async function runBenchmark(): Promise<void> {
    if (benchmarking) return
    const restoreQuery = query
    setBenchmarking(true)
    try {
      // Let the busy state paint before the measurement starts.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0))
      const startIndex = Math.max(0, BENCH_QUERIES.findIndex((candidate) => candidate !== restoreQuery))
      const sequence = [...BENCH_QUERIES.slice(startIndex), ...BENCH_QUERIES.slice(0, startIndex)]
      const samples: PerfSample[] = []
      for (let index = 0; index < BENCH_SAMPLES; index += 1) {
        const nextQuery = sequence[index % sequence.length]
        const expectedRows = filterTasks(TASKS, nextQuery).length
        const started = performance.now()
        // Real React filter + commit of the resulting rows (up to all 1,000).
        flushSync(() => {
          setQuery(nextQuery)
        })
        // Next animation frame: style, layout and the frame that presents the rows.
        await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))
        const duration = performance.now() - started
        samples.push({ index: index + 1, query: nextQuery, rows: expectedRows, durationMs: round(duration) })
      }
      flushSync(() => {
        setQuery(restoreQuery)
      })
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))

      const durations = samples.map((sample) => sample.durationMs)
      const result: PerfResult = {
        schemaVersion: 1,
        kind: 'docs-macos-task-filter-render',
        libraryVersion: VERSION,
        recordedAt: new Date().toISOString(),
        datasetSize: TASKS.length,
        sampleCount: samples.length,
        unit: 'ms',
        queries: sequence,
        method:
          'Time from a query change to the next animation frame callback after React updates the list. P95 uses nearest rank.',
        device: {
          viewport: { width: window.innerWidth, height: window.innerHeight },
          devicePixelRatio: window.devicePixelRatio,
        },
        summary: {
          minMs: round(Math.min(...durations)),
          p50Ms: round(percentile(durations, 0.5)),
          p95Ms: round(percentile(durations, 0.95)),
          maxMs: round(Math.max(...durations)),
        },
        samples,
        notes: ['Results depend on viewport size and browser load. No network time is included.'],
      }
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
      const url = URL.createObjectURL(new Blob([`${JSON.stringify(result, null, 2)}\n`], { type: 'application/json' }))
      urlRef.current = url
      setPerfUrl(url)
      setPerf(result)
    } finally {
      setBenchmarking(false)
    }
  }

  function clearSearchAndFocus(): void {
    setQuery('')
    searchRef.current?.focus()
  }

  return (
    <div className="docs-scenario" data-testid="scenario-macos">
      <div className="docs-paper-head">
        <span className="docs-paper-brand">Tasks</span>
        <span className="docs-paper-note">1,000 tasks</span>
      </div>
      <p className="docs-paper-title">Time · Task · Status</p>

      <div className="docs-row-actions">
        <label className="docs-check">
          <input
            type="checkbox"
            data-testid="compact-toggle"
            checked={compact}
            onChange={(event) => setCompact(event.target.checked)}
          />
          Compact spacing
        </label>
        <Button
          variant="plain"
          busy={benchmarking}
          busyLabel="Measuring…"
          onClick={() => { void runBenchmark() }}
        >
          Run 1,000-task benchmark
        </Button>
        <output className="docs-output" data-testid="macos-count" aria-live="polite">
          {rows.length} of {TASKS.length} tasks
        </output>
      </div>

      <div className="docs-perf" data-testid="macos-perf">
        {perf ? (
          <>
            <div className="docs-perf-grid">
              <div className="docs-perf-cell"><b>{perf.sampleCount}</b><span>samples</span></div>
              <div className="docs-perf-cell"><b>{perf.datasetSize.toLocaleString('en-US')}</b><span>tasks in dataset</span></div>
              <div className="docs-perf-cell"><b data-testid="perf-p50">{perf.summary.p50Ms} ms</b><span>P50</span></div>
              <div className="docs-perf-cell"><b data-testid="perf-p95">{perf.summary.p95Ms} ms</b><span>P95 · nearest-rank</span></div>
            </div>
            <p className="docs-meta">
              Viewport {perf.device.viewport.width}×{perf.device.viewport.height} · DPR {perf.device.devicePixelRatio}
            </p>
            <div className="docs-row-actions">
              {perfUrl ? (
                <a className="docs-btn" href={perfUrl} download="ming-ui-macos-tasks-perf.json" data-testid="perf-download">
                  Download JSON
                </a>
              ) : null}
              <span className="docs-meta">Results stay in this tab.</span>
            </div>
            <pre data-testid="perf-json" tabIndex={0} aria-label="macOS 1,000-task performance JSON">{JSON.stringify(perf, null, 2)}</pre>
          </>
        ) : (
          <p className="docs-meta" data-testid="perf-idle">
            Run 30 searches to compare filter times. You can download the results as JSON.
          </p>
        )}
      </div>

      <SearchField
        ref={searchRef}
        label="Search tasks"
        value={query}
        placeholder="Task name, e.g. Check"
        onValueChange={setQuery}
      />

      <div className="docs-status-line">
        <output data-testid="macos-summary">
          {rows.length} {rows.length === 1 ? 'task' : 'tasks'} · {failedCount} failed
        </output>
        <span className="docs-meta">Tab from the field reaches the first row · Enter opens detail</span>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          reason={trimmedQuery ? 'filtered' : 'empty'}
          message={trimmedQuery ? `No tasks match “${trimmedQuery}”.` : 'No tasks available.'}
          action={trimmedQuery ? <Button variant="plain" onClick={clearSearchAndFocus}>Clear search</Button> : undefined}
        />
      ) : (
        <ul
          className={compact ? 'ming-rows docs-task-list docs-task-list--compact' : 'ming-rows docs-task-list'}
          data-testid="macos-results"
          data-compact={compact ? 'true' : 'false'}
          aria-label="Task results"
        >
          {rows.map((task) => (
            <ListRow
              key={task.id}
              title={task.name}
              meta={task.time}
              trailing={task.status}
              onActivate={() => setDetailTask(task)}
            />
          ))}
        </ul>
      )}

      <div className="docs-sim-bar">
        <span className="docs-meta">
          Search for “Check” to narrow the list to 100 tasks.
        </span>
      </div>

      <Dialog
        open={detailTask !== null}
        title={detailTask ? detailTask.name : 'Task detail'}
        onClose={() => setDetailTask(null)}
      >
        {detailTask ? (
          <>
            <dl className="docs-detail-list">
              <div><dt>Time</dt><dd>{detailTask.time}</dd></div>
              <div><dt>Status</dt><dd>{detailTask.status}</dd></div>
              <div><dt>Task</dt><dd>#{String(detailTask.id).padStart(4, '0')}</dd></div>
            </dl>
            <p className="docs-meta">Press Esc to return to this task in the list.</p>
          </>
        ) : null}
      </Dialog>
    </div>
  )
}
