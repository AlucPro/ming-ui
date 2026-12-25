import { useEffect, useState } from 'react'

interface FetchState {
  text: string | null
  error: string | null
  loading: boolean
}

/**
 * Loads a same-origin static asset such as /ai.md or /changelog.md. Only
 * relative root URLs served by the docs site itself are ever requested.
 */
export function useFetchText(url: string): FetchState {
  const [state, setState] = useState<FetchState>({ text: null, error: null, loading: true })

  useEffect(() => {
    let cancelled = false
    setState({ text: null, error: null, loading: true })
    fetch(url, { headers: { Accept: 'text/plain, text/markdown, */*' } })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.text()
      })
      .then((text) => {
        if (!cancelled) setState({ text, error: null, loading: false })
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({
            text: null,
            error: error instanceof Error ? error.message : String(error),
            loading: false,
          })
        }
      })
    return () => {
      cancelled = true
    }
  }, [url])

  return state
}
