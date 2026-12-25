import { useRef, useState } from 'react'
import { Button, SearchField } from '@alucpro/ming-ui-react'

export default function SearchFieldExample() {
  const [query, setQuery] = useState('')
  const [changes, setChanges] = useState(0)
  const [clears, setClears] = useState(0)
  const [composing, setComposing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="docs-example-stack">
      <SearchField
        ref={inputRef}
        label="Search posts"
        value={query}
        placeholder="Title or keyword"
        onValueChange={(value) => {
          setQuery(value)
          setChanges((n) => n + 1)
        }}
        onClear={() => setClears((n) => n + 1)}
        onCompositionChange={setComposing}
      />
      <output className="docs-output" data-testid="search-state">
        value “{query}” · onValueChange: {changes} · onClear: {clears} · composing: {composing ? 'yes' : 'no'}
      </output>
      <div className="docs-row-actions">
        <Button variant="plain" onClick={() => inputRef.current?.focus()}>Focus search input</Button>
        <Button variant="plain" onClick={() => setQuery('quiet reading')}>Set “quiet reading” from outside</Button>
        <Button variant="plain" onClick={() => setQuery('')}>Clear from outside (no onClear)</Button>
      </div>
      <SearchField
        label="Search archived posts (disabled)"
        value="2026"
        onValueChange={() => {}}
        disabled
      />
    </div>
  )
}
