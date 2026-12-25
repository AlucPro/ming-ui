import { useMemo, useRef, useState } from 'react'
import { Button, Dialog, EmptyState, FilterGroup, ListRow, Notice, SearchField, Toolbar } from '@alucpro/ming-ui-react'
import {
  ADMIN_GROUPS,
  ADMIN_POSTS,
  adminGroupLabel,
  bumpClock,
  filterAdminPosts,
} from '../data/scenarios'
import type { AdminGroup, AdminPost } from '../data/scenarios'

type EditorState = { mode: 'new' } | { mode: 'edit'; postId: string } | null

/**
 * Admin · Posts / Private / Trash with synthetic data.
 * Behaviour under test:
 *  - switching groups clears the query; clicking the current group keeps it;
 *  - search matches title or slug;
 *  - Simulate offline freezes the visible rows and the "last checked" time,
 *    keeps the query, closes any editor and disables every write action;
 *  - Retry keeps the query, refreshes the time and re-enables writes;
 *  - empty results show EmptyState(filtered) with Clear search + focus return.
 */
export default function AdminScenario() {
  const [posts, setPosts] = useState<AdminPost[]>(ADMIN_POSTS)
  const [group, setGroup] = useState<AdminGroup>('posts')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [offline, setOffline] = useState(false)
  const [frozenRows, setFrozenRows] = useState<AdminPost[] | null>(null)
  const [checkedAt, setCheckedAt] = useState('10:24')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [editor, setEditor] = useState<EditorState>(null)
  const [newCount, setNewCount] = useState(0)
  const searchRef = useRef<HTMLInputElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  const matched = useMemo(() => filterAdminPosts(posts, { group, query }), [posts, group, query])
  const displayed = offline && frozenRows ? frozenRows : matched
  const selectedPost = posts.find((post) => post.id === selectedId) ?? null
  const canEdit = !offline && selectedPost !== null && selectedPost.group === group
  const editingPost = editor?.mode === 'edit' ? posts.find((post) => post.id === editor.postId) ?? null : null
  const groupLabel = adminGroupLabel(group)

  function changeGroup(next: AdminGroup): void {
    if (next === group) return
    setGroup(next)
    setQuery('')
    setSelectedId(null)
    setStatusMessage(null)
  }

  function selectRow(post: AdminPost): void {
    setSelectedId(post.id)
    setStatusMessage(null)
  }

  function goOffline(): void {
    if (offline) return
    setFrozenRows(matched)
    setOffline(true)
    setEditor(null)
    setStatusMessage(null)
  }

  function retry(): void {
    if (!offline) return
    setOffline(false)
    setFrozenRows(null)
    setCheckedAt((previous) => bumpClock(previous))
    setStatusMessage('Back online. Results updated.')
  }

  function clearSearchAndFocus(): void {
    setQuery('')
    searchRef.current?.focus()
  }

  function openNew(): void {
    if (offline) return
    setStatusMessage(null)
    setEditor({ mode: 'new' })
  }

  function openEdit(): void {
    if (offline || !selectedPost) return
    setStatusMessage(null)
    setEditor({ mode: 'edit', postId: selectedPost.id })
  }

  function closeEditor(): void {
    setEditor(null)
  }

  function saveEditor(): void {
    if (offline) return
    const nextTime = bumpClock(checkedAt)
    setCheckedAt(nextTime)
    if (editor?.mode === 'new') {
      const id = `new-${newCount + 1}`
      const created: AdminPost = {
        id,
        title: 'Untitled draft',
        slug: '',
        group: 'posts',
        updated: nextTime,
        status: 'Draft',
      }
      setPosts((previous) => [created, ...previous])
      setNewCount((count) => count + 1)
      setGroup('posts')
      setQuery('')
      setSelectedId(id)
      setEditor(null)
      setStatusMessage('Draft created.')
      return
    }
    if (editor?.mode === 'edit') {
      const target = posts.find((post) => post.id === editor.postId)
      setPosts((previous) => previous.map((post) => (post.id === editor.postId ? { ...post, updated: nextTime } : post)))
      setEditor(null)
      setStatusMessage(`Saved “${target?.title ?? 'post'}”.`)
    }
  }

  return (
    <div className="docs-scenario" data-testid="scenario-admin">
      <div className="docs-paper-head">
        <span className="docs-paper-brand">Articles</span>
        <span className="docs-paper-note">Editor</span>
      </div>
      <p className="docs-paper-title">Posts · Private · Trash</p>

      {offline ? (
        <Notice
          kind="error"
          message={`Offline. Showing results from ${checkedAt}. Write actions are paused.`}
          action="Retry"
          onAction={retry}
        />
      ) : null}

      {statusMessage ? <Notice kind="status" message={statusMessage} /> : null}

      <Toolbar
        leading={<FilterGroup label="Post groups" items={ADMIN_GROUPS} value={group} onChange={(value) => changeGroup(value as AdminGroup)} disabled={offline} />}
        actions={
          <>
            <Button variant="plain" disabled={!canEdit || offline} onClick={openEdit}>Edit post</Button>
            <Button variant="primary" disabled={offline} onClick={openNew}>+ New post</Button>
          </>
        }
      />

      <SearchField
        ref={searchRef}
        label="Search posts"
        value={query}
        placeholder="Title or slug"
        disabled={offline}
        onValueChange={setQuery}
        onClear={() => setQuery('')}
      />

      <div className="docs-status-line">
        <output data-testid="admin-count">
          {displayed.length} {displayed.length === 1 ? 'post' : 'posts'} shown · {groupLabel} · {offline ? 'offline snapshot' : 'online (simulated)'}
        </output>
        <span className="docs-retry-time" data-testid="admin-checked">Last checked {checkedAt}</span>
      </div>

      {displayed.length === 0 ? (
        offline ? (
          <EmptyState reason="empty" message="No cached results for this view. Retry when the connection is back." />
        ) : query.trim() ? (
          <EmptyState
            reason="filtered"
            message={`No posts match “${query.trim()}” in ${groupLabel}.`}
            action={<Button variant="plain" onClick={clearSearchAndFocus}>Clear search</Button>}
          />
        ) : (
          <EmptyState
            reason="empty"
            message={`Nothing in ${groupLabel} yet.`}
            action={group === 'posts' ? <Button variant="primary" onClick={openNew}>+ New post</Button> : undefined}
          />
        )
      ) : (
        <ul className="ming-rows" aria-label={`${groupLabel} posts`} data-testid="admin-results">
          {displayed.map((post) => (
            <ListRow
              key={post.id}
              title={post.title}
              meta={`Updated ${post.updated}`}
              trailing={post.status}
              className={post.id === selectedId ? 'docs-selected' : undefined}
              onActivate={() => selectRow(post)}
            />
          ))}
        </ul>
      )}

      <div className="docs-status-line">
        <output data-testid="admin-selection">
          {selectedPost && selectedPost.group === group ? `Selected: ${selectedPost.title || 'Untitled draft'}` : 'No post selected'}
        </output>
        <span className="docs-meta">Refresh to reset the list</span>
      </div>

      <div className="docs-sim-bar">
        <Button variant="plain" disabled={offline} onClick={goOffline}>Simulate offline</Button>
        <span className="docs-meta">
          Simulated disconnection only. The old rows and {checkedAt} stay visible; Retry keeps the query and returns online.
        </span>
      </div>

      <Dialog
        open={editor !== null}
        title={editor?.mode === 'edit' ? 'Edit post' : 'New post'}
        onClose={closeEditor}
        initialFocus={cancelRef}
        actions={
          <>
            <Button ref={cancelRef} variant="plain" onClick={closeEditor}>
              Cancel
            </Button>
            <Button variant="primary" disabled={offline} onClick={saveEditor}>
              {editor?.mode === 'edit' ? 'Save changes' : 'Create draft'}
            </Button>
          </>
        }
      >
        {editor?.mode === 'edit' ? (
          <>
            <p>Editing “{editingPost?.title || 'Untitled draft'}”. Save to update the timestamp.</p>
            <p className="docs-meta">Slug: {editingPost?.slug || '—'} · No request leaves this page.</p>
          </>
        ) : (
          <>
            <p>Your new draft will appear in Posts until you refresh the page.</p>
            <p className="docs-meta">Writes are disabled while the simulated connection is offline.</p>
          </>
        )}
      </Dialog>
    </div>
  )
}
