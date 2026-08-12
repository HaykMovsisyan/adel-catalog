// Fetched at runtime from /config.json (public/config.json in dev), not baked
// into the JS bundle — mirrors the pattern already used by the existing RIA
// Angular frontend's assets/config.json, so ops can repoint instances/paths
// or tune the poll interval without a rebuild.

export interface AppConfig {
  instances: Record<string, string>
  defaultInstance: string
  indexFile: string
  historyFile: string
  pollIntervalMs: number
}

export async function loadConfig(): Promise<AppConfig> {
  // BASE_URL respects the `base` set in vite.config.ts, so this resolves
  // correctly whether served from site root or a subpath like /adel/.
  const res = await fetch(`${import.meta.env.BASE_URL}config.json`, { cache: 'no-store' })
  if (!res.ok) {
    throw new Error(`Failed to load /config.json: ${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<AppConfig>
}
