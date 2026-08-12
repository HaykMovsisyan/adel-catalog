import { useCallback, useEffect, useRef, useState } from 'react'
import type { CatalogueIndex } from '../types/catalogue'

interface UseCatalogueDataResult {
  data: CatalogueIndex | null
  loading: boolean
  error: string | null
  lastUpdated: Date | null
  refresh: () => void
}

/**
 * Fetches {basePath}{indexFile} and re-fetches on an interval so the UI picks
 * up new data automatically after the collector's next run — without the
 * page needing a manual reload. `basePath` is undefined until config loads;
 * the hook simply stays idle until it's provided.
 */
export function useCatalogueData(
  basePath: string | undefined,
  indexFile: string | undefined,
  pollIntervalMs: number | undefined,
): UseCatalogueDataResult {
  const [data, setData] = useState<CatalogueIndex | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const inFlight = useRef(false)

  const fetchData = useCallback(async () => {
    if (!basePath || !indexFile || inFlight.current) return
    inFlight.current = true
    try {
      const res = await fetch(`${basePath}${indexFile}`, { cache: 'no-store' })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      const json = (await res.json()) as CatalogueIndex
      setData(json)
      setLastUpdated(new Date())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
      inFlight.current = false
    }
  }, [basePath, indexFile])

  useEffect(() => {
    if (!basePath || !indexFile) return
    setLoading(true)
    fetchData()
    if (!pollIntervalMs) return
    const id = setInterval(fetchData, pollIntervalMs)
    return () => clearInterval(id)
  }, [basePath, indexFile, pollIntervalMs, fetchData])

  return { data, loading, error, lastUpdated, refresh: fetchData }
}
