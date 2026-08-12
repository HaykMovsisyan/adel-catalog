import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { Header } from './components/Header'
import { StatRail, type StatusFilter } from './components/StatRail'
import { FilterBar } from './components/FilterBar'
import { MemberGroup } from './components/MemberGroup'
import { Footer } from './components/Footer'
import { loadConfig, type AppConfig } from './config'
import { useCatalogueData } from './hooks/useCatalogueData'
import type { Lang } from './i18n'
import { STRINGS } from './i18n'
import type { Subsystem } from './types/catalogue'
import { subsystemDisplayStatus } from './types/catalogue'

function matches(item: Subsystem, search: string, classFilter: string, statusFilter: StatusFilter) {
  if (classFilter !== 'ALL' && item.memberClass !== classFilter) return false
  if (statusFilter !== 'ALL' && subsystemDisplayStatus(item) !== statusFilter) return false
  if (search) {
    const q = search.toLowerCase()
    const haystack = [
      item.memberCode,
      item.subsystemCode,
      ...item.services.map((s) => s.serviceCode),
      ...item.methods.map((m) => m.serviceCode),
    ]
      .join(' ')
      .toLowerCase()
    if (!haystack.includes(q)) return false
  }
  return true
}

function groupByMember(items: Subsystem[]) {
  const groups = new Map<string, { memberClass: string; memberCode: string; items: Subsystem[] }>()
  for (const it of items) {
    const key = `${it.memberClass}:${it.memberCode}`
    if (!groups.has(key)) groups.set(key, { memberClass: it.memberClass, memberCode: it.memberCode, items: [] })
    groups.get(key)!.items.push(it)
  }
  return Array.from(groups.values()).sort((a, b) => a.memberCode.localeCompare(b.memberCode))
}

export default function App() {
  const [config, setConfig] = useState<AppConfig | null>(null)
  const [configError, setConfigError] = useState<string | null>(null)

  useEffect(() => {
    loadConfig()
      .then(setConfig)
      .catch((err) => setConfigError(err instanceof Error ? err.message : String(err)))
  }, [])

  const instance = config?.defaultInstance ?? ''
  const basePath = config?.instances[instance]
  const { data, loading, error, lastUpdated } = useCatalogueData(basePath, config?.indexFile, config?.pollIntervalMs)

  const [lang, setLang] = useState<Lang>('eng')
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')
  const [expandedMembers, setExpandedMembers] = useState<Set<string>>(new Set())
  const [expandedSubs, setExpandedSubs] = useState<Set<string>>(new Set())
  const [expandedServices, setExpandedServices] = useState<Set<string>>(new Set())
  const [allExpanded, setAllExpanded] = useState(false)

  const t = STRINGS[lang]

  const classes = useMemo(() => {
    if (!data) return []
    return Array.from(new Set(data.map((d) => d.memberClass))).sort()
  }, [data])

  const stats = useMemo(() => {
    if (!data) return { total: 0, ok: 0, error: 0, empty: 0 }
    let ok = 0,
      err = 0,
      empty = 0
    for (const d of data) {
      const s = subsystemDisplayStatus(d)
      if (s === 'OK') ok++
      else if (s === 'ERROR') err++
      else empty++
    }
    return { total: data.length, ok, error: err, empty }
  }, [data])

  const filtered = useMemo(() => {
    if (!data) return []
    return data.filter((item) => matches(item, search, classFilter, statusFilter))
  }, [data, search, classFilter, statusFilter])

  const groups = useMemo(() => groupByMember(filtered), [filtered])

  // Auto-expand member groups that match an active search, so results are
  // visible without an extra click.
  useEffect(() => {
    if (!search) return
    setExpandedMembers((prev) => {
      const next = new Set(prev)
      for (const g of groups) next.add(`${g.memberClass}:${g.memberCode}`)
      return next
    })
  }, [search, groups])

  function toggleMember(key: string) {
    setExpandedMembers((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleSub(key: string) {
    setExpandedSubs((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleService(key: string) {
    setExpandedServices((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  function toggleExpandAll() {
    if (allExpanded) {
      setExpandedMembers(new Set())
      setExpandedSubs(new Set())
      setExpandedServices(new Set())
      setAllExpanded(false)
    } else {
      setExpandedMembers(new Set(groups.map((g) => `${g.memberClass}:${g.memberCode}`)))
      setAllExpanded(true)
    }
  }

  return (
    <>
      <header className="top">
        <Header instance={instance || '—'} lang={lang} onLangChange={setLang} />
        <StatRail lang={lang} counts={stats} active={statusFilter} onSelect={setStatusFilter} />
        <FilterBar
          lang={lang}
          search={search}
          onSearchChange={setSearch}
          classes={classes}
          activeClass={classFilter}
          onClassChange={setClassFilter}
          allExpanded={allExpanded}
          onToggleExpandAll={toggleExpandAll}
        />
        <div className="result-count">
          {filtered.length} / {data?.length ?? 0} {t.subsystems.toLowerCase()}
        </div>
      </header>

      {configError ? <div className="status-banner error">{t.errorLoading(configError)}</div> : null}
      {!configError && error ? <div className="status-banner error">{t.errorLoading(error)}</div> : null}
      {!configError && !error && loading && !data ? <div className="status-banner loading">{t.loading}</div> : null}

      <main>
        {data && filtered.length === 0 ? (
          <div className="no-results">{t.noResults}</div>
        ) : (
          groups.map((g) => {
            const key = `${g.memberClass}:${g.memberCode}`
            return (
              <MemberGroup
                key={key}
                memberClass={g.memberClass}
                memberCode={g.memberCode}
                items={g.items}
                lang={lang}
                open={expandedMembers.has(key)}
                onToggle={() => toggleMember(key)}
                expandedSubs={expandedSubs}
                onToggleSub={toggleSub}
                expandedServices={expandedServices}
                onToggleService={toggleService}
              />
            )
          })
        )}
      </main>

      <Footer lang={lang} shownCount={filtered.length} dataPath={`${basePath ?? ''}${config?.indexFile ?? ''}`} lastUpdated={lastUpdated} />
    </>
  )
}
