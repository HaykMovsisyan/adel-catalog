import type { Lang } from '../i18n'
import { STRINGS } from '../i18n'
import { SearchIcon } from './icons'

interface FilterBarProps {
  lang: Lang
  search: string
  onSearchChange: (value: string) => void
  classes: string[]
  activeClass: string
  onClassChange: (cls: string) => void
  allExpanded: boolean
  onToggleExpandAll: () => void
}

export function FilterBar({
  lang,
  search,
  onSearchChange,
  classes,
  activeClass,
  onClassChange,
  allExpanded,
  onToggleExpandAll,
}: FilterBarProps) {
  const t = STRINGS[lang]

  return (
    <div className="filter-bar">
      <div className="search-box">
        <SearchIcon />
        <input
          type="text"
          placeholder={t.searchPh}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>
      <div className="pill-group">
        <button className={activeClass === 'ALL' ? 'active' : ''} onClick={() => onClassChange('ALL')}>
          {t.all}
        </button>
        {classes.map((cls) => (
          <button key={cls} className={activeClass === cls ? 'active' : ''} onClick={() => onClassChange(cls)}>
            {cls}
          </button>
        ))}
      </div>
      <button className="expand-toggle" onClick={onToggleExpandAll}>
        {allExpanded ? t.collapse : t.expand}
      </button>
    </div>
  )
}
