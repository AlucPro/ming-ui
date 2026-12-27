# <img src="./apps/ui-docs/resources/brand/ming-ui.svg" width="40" height="40" alt=""> Ming UI

English · [简体中文](./README.zh-CN.md)

**A light theme for long articles and busy lists.** Start with one CSS file. Add React when you need a search field, a dialog, or a keyboard-friendly menu.

[Try the examples](https://ui.aluc.me/patterns/) · [Browse 15 components](https://ui.aluc.me/components/) · [Get the CSS](https://ui.aluc.me/ming-ui.css) · [Guide](#guide)

<img src="./docs/media/task-board.gif" width="680" alt="Searching for t3, going offline, then retrying the list refresh without losing the query or selection">

Watch the time above the search box. When the connection drops, you can still search the last list. Retry updates the time and keeps your place. [See how the task board works →](./examples/task-board/src/main.tsx)

- **Reading.** Set `lang` to give Chinese and English their own type size and line spacing. [Try an article](https://ui.aluc.me/components/prose/).
- **Keyboard use.** Open a [dialog](https://ui.aluc.me/components/dialog/), tab through it, then press Esc. Focus returns to the control that opened it.
- **Small footprint.** The three stylesheets together weigh about 3.6 KiB minified and gzipped. No bundled fonts. The React package has a single peer dependency, React.

## Guide

### HTML or Astro

Save [ming-ui.css](https://ui.aluc.me/ming-ui.css) next to `index.html` and paste this into the page. In Astro, put the file in `public/` and use `href="/ming-ui.css"` in your layout.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Field notes</title>
<link rel="stylesheet" href="./ming-ui.css">
<main data-ming-ui="light">
  <article class="ming-prose">
    <h1>Field notes</h1>
    <p>We reached the old bridge just before sunrise.</p>
    <details class="ming-disclosure">
      <summary>Route</summary>
      <p>Follow the creek for another mile.</p>
    </details>
  </article>
</main>
</html>
```

Using a bundler? Install [the core package](https://www.npmjs.com/package/@alucpro/ming-ui-core) and import just the styles you need.

```sh
npm install --save-exact @alucpro/ming-ui-core@0.2.1
```

### React

In a project with React `^19.3.1`, install both packages at the same version.

```sh
npm install --save-exact @alucpro/ming-ui-core@0.2.1 @alucpro/ming-ui-react@0.2.1
```

```tsx
import { useState } from 'react'
import '@alucpro/ming-ui-core/theme.css'
import '@alucpro/ming-ui-core/controls.css'
import { SearchField } from '@alucpro/ming-ui-react'

const notes = ['Old bridge', 'North trail', 'Creek crossing']

export default function Notes() {
  const [query, setQuery] = useState('')
  const matches = notes.filter(note => note.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <main data-ming-ui="light">
      <SearchField label="Search notes" placeholder="Search notes"
        value={query} onValueChange={setQuery} />
      <ul>{matches.map(note => <li key={note}>{note}</li>)}</ul>
      {!matches.length && <p role="status">No matching notes.</p>}
    </main>
  )
}
```

Your app owns the query, requests and selection. For remote search, use `onCompositionChange` to wait until the user finishes composing text. [React API](./packages/ui-react/README.md) · [SearchField example](https://ui.aluc.me/components/search-field/)

### Choose the styles

Import `theme.css` first. Set `data-ming-ui="light"` on a container to scope the styles, or on `<html>` for the whole page. Keep dialogs inside that scope.

| File in `@alucpro/ming-ui-core` | What it adds |
| --- | --- |
| `theme.css` | Colors, spacing, type and focus styles |
| `controls.css` | Buttons, fields, lists, dialogs and navigation |
| `prose.css` | Articles, code blocks and tables |

[Theme variables](https://ui.aluc.me/foundations/) · [All components](./packages/ui-core/src/components.json) · [Integration notes for coding assistants](./packages/ui-core/AI.md)

### Run locally

Use Node 22.22.3 and pnpm 10.7.1. A regular clone includes everything needed to build and test.

```sh
git clone https://github.com/AlucPro/ming-ui.git
cd ming-ui
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:4323](http://127.0.0.1:4323/). Run `pnpm exec playwright install chromium` once, then `pnpm test` to build the docs, pack both libraries and test them in a separate app. [Run the task board](./examples/task-board/README.md).

[MIT](./LICENSE) · [Report an issue](https://github.com/AlucPro/ming-ui/issues) · [Releases](https://github.com/AlucPro/ming-ui/releases)
