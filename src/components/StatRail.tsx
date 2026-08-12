import type { Lang } from '../i18n'
import { STRINGS } from '../i18n'
import type { DisplayStatus } from '../types/catalogue'

export type StatusFilter = 'ALL' | DisplayStatus

interface StatRailProps {
  lang: Lang
  counts: { total: number; ok: number; error: number; empty: number }
  active: StatusFilter
  onSelect: (status: StatusFilter) => void
}

export function StatRail({ lang, counts, active, onSelect }: StatRailProps) {
  const t = STRINGS[lang]

  const toggle = (status: StatusFilter) => onSelect(active === status ? 'ALL' : status)

  return (
    <div className="stat-rail">
      <button
        className={`stat-chip c-all ${active === 'ALL' ? 'active' : ''}`}
        onClick={() => onSelect('ALL')}
      >
        <span className="num mono">{counts.total}</span>
        <span className="label">{t.subsystems}</span>
      </button>
      <button className={`stat-chip c-ok ${active === 'OK' ? 'active' : ''}`} onClick={() => toggle('OK')}>
        <span className="num mono">{counts.ok}</span>
        <span className="label">{t.ok}</span>
      </button>
      <button
        className={`stat-chip c-error ${active === 'ERROR' ? 'active' : ''}`}
        onClick={() => toggle('ERROR')}
      >
        <span className="num mono">{counts.error}</span>
        <span className="label">{t.error}</span>
      </button>
      <button
        className={`stat-chip c-empty ${active === 'EMPTY' ? 'active' : ''}`}
        onClick={() => toggle('EMPTY')}
      >
        <span className="num mono">{counts.empty}</span>
        <span className="label">{t.empty}</span>
      </button>
    </div>
  )
}
