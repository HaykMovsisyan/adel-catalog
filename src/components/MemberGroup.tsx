import type { Lang } from '../i18n'
import { STRINGS } from '../i18n'
import type { Subsystem } from '../types/catalogue'
import { subsystemDisplayStatus } from '../types/catalogue'
import { Chevron } from './icons'
import { SubsystemRow } from './SubsystemRow'

interface MemberGroupProps {
  memberClass: string
  memberCode: string
  items: Subsystem[]
  lang: Lang
  open: boolean
  onToggle: () => void
  expandedSubs: Set<string>
  onToggleSub: (key: string) => void
  expandedServices: Set<string>
  onToggleService: (key: string) => void
}

export function MemberGroup({
  memberClass,
  memberCode,
  items,
  lang,
  open,
  onToggle,
  expandedSubs,
  onToggleSub,
  expandedServices,
  onToggleService,
}: MemberGroupProps) {
  const t = STRINGS[lang]
  const okCount = items.filter((i) => subsystemDisplayStatus(i) === 'OK').length
  const errCount = items.filter((i) => subsystemDisplayStatus(i) === 'ERROR').length

  return (
    <div className={`member-group ${open ? 'open' : ''}`}>
      <div className="member-head" onClick={onToggle}>
        <Chevron className="chevron" />
        <span className="member-class-tag">{memberClass}</span>
        <span className="member-code mono">{memberCode}</span>
        <span className="member-meta">
          {items.length} {t.subsystems.toLowerCase()}
        </span>
        <span className="mini-bar">
          {okCount ? (
            <span className="mini-count">
              <span className="dot ok" />
              {okCount}
            </span>
          ) : null}
          {errCount ? (
            <span className="mini-count">
              <span className="dot error" />
              {errCount}
            </span>
          ) : null}
        </span>
      </div>
      {open ? (
        <div className="member-body">
          {items.map((item) => {
            const subKey = `${item.memberClass}:${item.memberCode}:${item.subsystemCode}`
            return (
              <SubsystemRow
                key={subKey}
                item={item}
                subKey={subKey}
                lang={lang}
                open={expandedSubs.has(subKey)}
                onToggle={() => onToggleSub(subKey)}
                expandedServices={expandedServices}
                onToggleService={onToggleService}
              />
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
