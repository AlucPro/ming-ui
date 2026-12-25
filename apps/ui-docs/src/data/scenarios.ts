// Deterministic synthetic data for the three interaction scenarios. Nothing
// here mirrors private content, calls an API or depends on .local fixtures.

export type AdminGroup = 'posts' | 'private' | 'trash'

export interface AdminPost {
  id: string
  title: string
  slug: string
  group: AdminGroup
  updated: string
  status: string
}

export const ADMIN_GROUPS: Array<{ value: AdminGroup; label: string }> = [
  { value: 'posts', label: 'Posts' },
  { value: 'private', label: 'Private' },
  { value: 'trash', label: 'Trash' },
]

export const ADMIN_POSTS: AdminPost[] = [
  { id: 'p1', title: 'Designing a quiet reading list', slug: 'quiet-reading-list', group: 'posts', updated: '10:24', status: 'Published' },
  { id: 'p2', title: '雨后的山脊', slug: 'mountain-trail-journal', group: 'posts', updated: '09:58', status: 'Published' },
  { id: 'p3', title: 'Offline-first notes for a reading list', slug: 'offline-first-reading', group: 'posts', updated: '09:12', status: 'Draft' },
  { id: 'p4', title: 'Type-safe tokens from one JSON source', slug: 'type-safe-tokens', group: 'posts', updated: 'Yesterday', status: 'Published' },
  { id: 'q0', title: '冬日读书笔记', slug: 'winter-reading-notes', group: 'private', updated: '10:20', status: 'Private' },
  { id: 'q1', title: 'Draft: 2027 reading roundup', slug: 'draft-2027-reading', group: 'private', updated: 'Dec 20', status: 'Private' },
  { id: 'q2', title: 'Untitled draft', slug: '', group: 'private', updated: 'Dec 19', status: 'Private' },
  { id: 't1', title: 'Sorting bookmarks', slug: 'sorting-bookmarks', group: 'trash', updated: 'Dec 12', status: 'Deleted' },
  { id: 't2', title: 'Spring cleanup notes', slug: 'spring-cleanup', group: 'trash', updated: 'Dec 08', status: 'Deleted' },
]

export interface AdminFilters {
  group: AdminGroup
  query: string
}

/** Admin search matches the title or the slug; switching groups is the caller's job. */
export function filterAdminPosts(posts: AdminPost[], filters: AdminFilters): AdminPost[] {
  const needle = filters.query.trim().toLowerCase()
  return posts.filter((post) => {
    if (post.group !== filters.group) return false
    if (!needle) return true
    return post.title.toLowerCase().includes(needle) || post.slug.toLowerCase().includes(needle)
  })
}

export function adminGroupLabel(group: AdminGroup): string {
  return ADMIN_GROUPS.find((item) => item.value === group)?.label ?? group
}

/** Advances a synthetic HH:MM label by one minute (wraps at midnight). */
export function bumpClock(label: string): string {
  const [hours, minutes] = label.split(':').map((part) => Number(part))
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return label
  const total = ((hours * 60 + minutes + 1) % 1440 + 1440) % 1440
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

export interface BlogPost {
  slug: string
  title: string
  lang: 'en' | 'zh-CN'
  topic: 'code' | 'life' | 'writing'
  /** Calendar year for dated posts, or the literal 'undated'. */
  year: number | 'undated'
  /** Display label for the date column (YYYY-MM-DD or Undated). */
  dateLabel: string
  /** Synthetic teaser paragraphs shown in the same-page reader demo. */
  excerpt: string[]
}

export const BLOG_TOPICS = [
  { value: '', label: 'All topics' },
  { value: 'code', label: 'Code' },
  { value: 'life', label: 'Life' },
  { value: 'writing', label: 'Writing' },
]

export const BLOG_YEARS = [
  { value: '', label: 'All years' },
  { value: '2026', label: '2026' },
  { value: '2025', label: '2025' },
  { value: 'undated', label: 'Undated' },
]

export const BLOG_TOPIC_LABELS: Record<BlogPost['topic'], string> = {
  code: 'Code',
  life: 'Life',
  writing: 'Writing',
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'quiet-reading-list',
    title: 'Designing a quiet reading list',
    lang: 'en',
    topic: 'writing',
    year: 2026,
    dateLabel: '2026-11-02',
    excerpt: [
      'A catalogue should disappear while you look for something to read. No counters, no cover art, no recommendation carousel — only dates, titles and the few filters that actually help you find an old note.',
    ],
  },
  {
    slug: 'mountain-trail-journal',
    title: '雨后的山脊',
    lang: 'zh-CN',
    topic: 'life',
    year: 2026,
    dateLabel: '2026-09-18',
    excerpt: [
      '走出树林的时候，山脊正好从云后露出来。路线并不复杂，难的是在午后起雾之前判断哪一段该回头。',
    ],
  },
  {
    slug: 'type-safe-tokens',
    title: 'Type-safe tokens from one JSON source',
    lang: 'en',
    topic: 'code',
    year: 2026,
    dateLabel: '2026-08-07',
    excerpt: [
      'When the palette lives in one JSON file, every theme variable can be checked against it at build time. The interesting part is not generation — it is refusing to let two sources drift.',
    ],
  },
  {
    slug: 'quiet-morning-trail',
    title: 'A quiet morning on the trail',
    lang: 'en',
    topic: 'life',
    year: 2026,
    dateLabel: '2026-05-03',
    excerpt: [
      'We left before dawn with water for two days and a paper map that never needs charging. The ridge appeared through the cloud, and the path turned west.',
    ],
  },
  {
    slug: 'first-component-contract',
    title: 'Writing the first component contract',
    lang: 'en',
    topic: 'code',
    year: 2026,
    dateLabel: '2026-03-12',
    excerpt: [
      'A contract is more than a list of props. It says which element receives focus, who owns the query, and what must remain true while a request is in flight.',
    ],
  },
  {
    slug: 'offline-first-reading',
    title: 'Offline-first notes for a reading list',
    lang: 'en',
    topic: 'code',
    year: 2025,
    dateLabel: '2025-12-01',
    excerpt: [
      'Cached results are useful only if the page says how old they are and which writes are paused. “Offline” alone leaves the reader guessing whether a click will be lost.',
    ],
  },
  {
    slug: 'winter-reading-notes',
    title: 'Winter reading notes',
    lang: 'en',
    topic: 'life',
    year: 2025,
    dateLabel: '2025-10-20',
    excerpt: [
      'Short days make a small reading stack feel generous. Three books, one notebook, and a rule against starting a fourth before finishing one.',
    ],
  },
  {
    slug: 'slow-writing',
    title: 'A small guide to slow writing',
    lang: 'en',
    topic: 'writing',
    year: 2025,
    dateLabel: '2025-02-14',
    excerpt: [
      'Write the sentence you would say out loud, then cut the part that explains why it matters. The reader usually arrives there before you do.',
    ],
  },
  {
    slug: 'long-identifier-title',
    title: 'Notes on writing a very-long-unbroken-identifier-without-any-spaces-in-the-title-and-what-it-means-for-layout',
    lang: 'en',
    topic: 'writing',
    year: 2025,
    dateLabel: '2025-01-09',
    excerpt: [
      'Long unbroken strings are a layout test, not a stylistic preference. A title column must wrap or break them without pushing the date or the status out of the viewport.',
    ],
  },
  {
    slug: 'sorting-bookmarks',
    title: '整理书签',
    lang: 'zh-CN',
    topic: 'code',
    year: 'undated',
    dateLabel: 'Undated',
    excerpt: [
      '从旧浏览器导出的书签没有日期。我把常用的三页放进工具栏，其余的按主题收好。',
    ],
  },
  {
    slug: 'notes-on-writing',
    title: '关于整理与写作的零散想法',
    lang: 'zh-CN',
    topic: 'writing',
    year: 'undated',
    dateLabel: 'Undated',
    excerpt: [
      '在每张卡片上写下一个问题。等到重新翻开笔记，问题往往比当初起的标题更好找。',
    ],
  },
]

export interface BlogFilters {
  query: string
  topic: string
  year: string
}

/** Pure filter used by the Blog pattern: query matches titles, topic/year intersect. */
export function filterBlogPosts(posts: BlogPost[], filters: BlogFilters): BlogPost[] {
  const query = filters.query.trim().toLowerCase()
  return posts.filter((post) => {
    if (query && !post.title.toLowerCase().includes(query)) return false
    if (filters.topic && post.topic !== filters.topic) return false
    if (filters.year) {
      if (filters.year === 'undated') {
        if (post.year !== 'undated') return false
      } else if (String(post.year) !== filters.year) {
        return false
      }
    }
    return true
  })
}

export interface BlogGroup {
  key: string
  label: string
  posts: BlogPost[]
}

/**
 * Dated posts are grouped by year descending; undated posts are grouped by
 * topic. Empty groups never appear in the result.
 */
export function groupBlogPosts(posts: BlogPost[]): BlogGroup[] {
  const dated = posts.filter((post) => post.year !== 'undated')
  const undated = posts.filter((post) => post.year === 'undated')
  const groups: BlogGroup[] = []
  const years = Array.from(new Set(dated.map((post) => Number(post.year)))).sort((a, b) => b - a)
  for (const year of years) {
    const inYear = dated
      .filter((post) => Number(post.year) === year)
      .sort((a, b) => b.dateLabel.localeCompare(a.dateLabel))
    if (inYear.length > 0) groups.push({ key: `year-${year}`, label: String(year), posts: inYear })
  }
  const topicOrder: BlogPost['topic'][] = ['code', 'life', 'writing']
  for (const topic of topicOrder) {
    const inTopic = undated.filter((post) => post.topic === topic)
    if (inTopic.length > 0) {
      groups.push({ key: `undated-${topic}`, label: `Undated · ${BLOG_TOPIC_LABELS[topic]}`, posts: inTopic })
    }
  }
  return groups
}

// ─────────────────────────────── macOS task list ───────────────────────────────

export type TaskStatus = 'Completed' | 'Failed' | 'Running' | 'Queued'

export interface Task {
  id: number
  time: string
  name: string
  status: TaskStatus
}

const TASK_VERBS = ['Backup', 'Sync', 'Index', 'Verify', 'Publish', 'Export', 'Clean', 'Archive', 'Rotate', 'Scan', 'Restore', 'Compact', 'Rebuild', 'Upload', 'Migrate', 'Summarize']
const TASK_OBJECTS = [
  'backup integrity',
  'nightly release',
  'disk usage',
  'search index',
  'photo library',
  'reading list',
  'archive keys',
  'course notes',
  'site bundle',
  'media cache',
  'draft folder',
  'release notes',
  'task history',
  'rss feed',
  'image variants',
  'storage quota',
]

function clockLabel(totalMinutes: number): string {
  const minutes = ((totalMinutes % 1440) + 1440) % 1440
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
}

export const TASK_COUNT = 1000

/**
 * 1,000 deterministic synthetic tasks. Every 10th task starts with "Check"
 * (100 in total); task #0010 carries an intentionally long name for the
 * wrapping and status-column checks.
 */
export function createTasks(count: number = TASK_COUNT): Task[] {
  const tasks: Task[] = []
  for (let index = 0; index < count; index += 1) {
    const verb = index % 10 === 0 ? 'Check' : TASK_VERBS[(index * 7 + 3) % TASK_VERBS.length]
    const object = TASK_OBJECTS[(index * 5 + (index % 3)) % TASK_OBJECTS.length]
    let name = `${verb} ${object} #${String(index).padStart(4, '0')}`
    if (index === 10) {
      name = 'Check the long-running nightly archive verification pipeline for the reading-list export without truncating the status column'
    }
    const status: TaskStatus = index % 11 === 0 ? 'Queued' : index % 7 === 0 ? 'Failed' : index % 5 === 0 ? 'Running' : 'Completed'
    tasks.push({
      id: index,
      time: clockLabel(624 - index * 2),
      name,
      status,
    })
  }
  return tasks
}

export function filterTasks(tasks: Task[], query: string): Task[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return tasks
  return tasks.filter((task) => task.name.toLowerCase().includes(needle))
}
