import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, EmptyState, ListRow, SearchField, Toolbar } from '@alucpro/ming-ui-react'
import {
  BLOG_POSTS,
  BLOG_TOPICS,
  BLOG_TOPIC_LABELS,
  BLOG_YEARS,
  filterBlogPosts,
  groupBlogPosts,
} from '../data/scenarios'

/**
 * Blog · a compact catalogue over synthetic posts.
 * Query matches titles; topic and year (including the explicit Undated value)
 * intersect. Dated posts are grouped by year, undated posts by topic; empty
 * groups disappear. Choosing Life + Undated yields no rows, so Clear search
 * can be exercised: it resets every condition and returns focus to the input.
 * Rows open a same-page reader; Back to results restores the row and keeps
 * the filters untouched.
 */
export default function BlogScenario() {
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState('')
  const [year, setYear] = useState('')
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const readerHeadingRef = useRef<HTMLHeadingElement>(null)

  const filtered = useMemo(() => filterBlogPosts(BLOG_POSTS, { query, topic, year }), [query, topic, year])
  const groups = useMemo(() => groupBlogPosts(filtered), [filtered])
  const selectedPost = selectedSlug ? BLOG_POSTS.find((post) => post.slug === selectedSlug) ?? null : null
  const hasFilters = query.trim() !== '' || topic !== '' || year !== ''

  useEffect(() => {
    if (selectedSlug) readerHeadingRef.current?.focus()
  }, [selectedSlug])

  function openPost(slug: string): void {
    if (selectedSlug === slug) {
      readerHeadingRef.current?.focus()
      return
    }
    setSelectedSlug(slug)
  }

  function backToResults(): void {
    const slug = selectedSlug
    const title = selectedPost?.title
    const stillListed = slug ? filtered.some((post) => post.slug === slug) : false
    setSelectedSlug(null)
    window.requestAnimationFrame(() => {
      if (stillListed && title) {
        const nodes = Array.from(document.querySelectorAll<HTMLElement>('#blog-results .ming-row-button, #blog-results .ming-row-title'))
        const target = nodes.find((node) => (node.textContent ?? '').includes(title))
        if (target) {
          target.focus()
          return
        }
      }
      searchRef.current?.focus()
    })
  }

  function clearAllAndFocus(): void {
    setQuery('')
    setTopic('')
    setYear('')
    setSelectedSlug(null)
    window.requestAnimationFrame(() => searchRef.current?.focus())
  }

  return (
    <div className="docs-scenario" data-testid="scenario-blog">
      <div className="docs-paper-head">
        <span className="docs-paper-brand">Articles</span>
        <span className="docs-paper-note">Archive</span>
      </div>
      <p className="docs-paper-title">Search, topic, year &amp; Undated</p>

      <Toolbar
        leading={
          <div className="docs-filter-line">
            <SearchField
              ref={searchRef}
              label="Search posts"
              value={query}
              placeholder="Search titles"
              onValueChange={setQuery}
              onClear={() => setQuery('')}
            />
            <span className="docs-field">
              <label htmlFor="blog-topic">Topic</label>
              <select id="blog-topic" name="topic" className="ming-select" value={topic} onChange={(event) => setTopic(event.target.value)}>
                {BLOG_TOPICS.map((option) => (
                  <option key={option.value || 'all'} value={option.value}>{option.label}</option>
                ))}
              </select>
            </span>
            <span className="docs-field">
              <label htmlFor="blog-year">Year</label>
              <select id="blog-year" name="year" className="ming-select" value={year} onChange={(event) => setYear(event.target.value)}>
                {BLOG_YEARS.map((option) => (
                  <option key={option.value || 'all'} value={option.value}>{option.label}</option>
                ))}
              </select>
            </span>
          </div>
        }
        actions={
          <output className="docs-meta" data-testid="blog-count" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? 'post' : 'posts'}
          </output>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          reason={hasFilters ? 'filtered' : 'empty'}
          message={hasFilters ? 'No posts match these filters.' : 'No posts in the catalogue yet.'}
          action={hasFilters ? <Button variant="plain" onClick={clearAllAndFocus}>Clear search</Button> : undefined}
        />
      ) : (
        <div id="blog-results" data-testid="blog-results">
          {groups.map((group) => (
            <div key={group.key} className="docs-group">
              <h3 className="docs-group-label">{group.label}</h3>
              <ul className="ming-rows" aria-label={`${group.label} posts`}>
                {group.posts.map((post) => (
                  <ListRow
                    key={post.slug}
                    title={post.title}
                    meta={post.dateLabel}
                    trailing={BLOG_TOPIC_LABELS[post.topic]}
                    lang={post.lang}
                    className={selectedSlug === post.slug ? 'docs-selected' : undefined}
                    onActivate={() => openPost(post.slug)}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {selectedPost ? (
        <div className="docs-reader" data-testid="blog-reader" role="region" aria-labelledby="blog-reader-title">
          <div className="docs-reader-head">
            <h3 id="blog-reader-title" ref={readerHeadingRef} tabIndex={-1}>{selectedPost.title}</h3>
            <Button variant="plain" onClick={backToResults}>Back to results</Button>
          </div>
          <p className="docs-meta">
            {selectedPost.dateLabel} · {BLOG_TOPIC_LABELS[selectedPost.topic]}
          </p>
          <article className="ming-prose" lang={selectedPost.lang}>
            {selectedPost.excerpt.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </article>
        </div>
      ) : null}

      <div className="docs-status-line">
        <span className="docs-meta">
          Choose Undated to find posts without a date.
        </span>
        <span className="docs-meta">Filters stay on this page · no API</span>
      </div>
    </div>
  )
}
