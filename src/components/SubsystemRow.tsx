import type { Lang } from '../i18n'
import { STRINGS } from '../i18n'
import type { Subsystem } from '../types/catalogue'
import { subsystemDisplayStatus } from '../types/catalogue'
import { Chevron } from './icons'
import { ServiceCard } from './ServiceCard'

interface SubsystemRowProps {
  item: Subsystem
  subKey: string
  lang: Lang
  open: boolean
  onToggle: () => void
  expandedServices: Set<string>
  onToggleService: (key: string) => void
}

export function SubsystemRow({
  item,
  subKey,
  lang,
  open,
  onToggle,
  expandedServices,
  onToggleService,
}: SubsystemRowProps) {
  const t = STRINGS[lang]
  const status = subsystemDisplayStatus(item)
  const hasDetail = item.services.length > 0 || item.methods.length > 0

  const statusLabel = status === 'OK' ? t.ok : status === 'ERROR' ? t.error : t.empty

  let summary = ''
  if (item.services.length) summary += `${item.services.length} ${t.services}`
  if (item.methods.length) summary += (summary ? ' · ' : '') + `${item.methods.length} ${t.methods}`

  return (
    <div className={`subsystem-row ${open ? 'open' : ''}`}>
      <div className={`subsystem-head ${hasDetail ? 'clickable' : ''}`} onClick={hasDetail ? onToggle : undefined}>
        <span className={`status-pill ${status}`}>{statusLabel}</span>
        <span className="subsystem-code">{item.subsystemCode}</span>
        <span className="subsystem-summary">{summary}</span>
        {hasDetail ? <Chevron className="sub-chevron" /> : null}
      </div>
      {hasDetail && open ? (
        <div className="subsystem-detail">
          {item.methods.length > 0 ? (
            <>
              <div className="detail-section-label">SOAP · {t.methods}</div>
              <div className="method-chip-row">
                {item.methods.map((m) => (
                  <span className="method-chip" key={m.serviceCode}>
                    {m.serviceCode}
                  </span>
                ))}
              </div>
            </>
          ) : null}
          {item.services.length > 0 ? (
            <>
              <div className="detail-section-label">REST · {t.services}</div>
              {item.services.map((s, i) => {
                const svcKey = `${subKey}:${i}`
                return (
                  <ServiceCard
                    key={svcKey}
                    service={s}
                    open={expandedServices.has(svcKey)}
                    onToggle={() => onToggleService(svcKey)}
                  />
                )
              })}
            </>
          ) : null}
          {item.methods.length === 0 && item.services.length === 0 ? (
            <div className="empty-note">{t.noServices}</div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
