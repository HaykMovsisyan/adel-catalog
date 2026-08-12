import type { RestService } from '../types/catalogue'
import { Chevron } from './icons'

interface ServiceCardProps {
  service: RestService
  open: boolean
  onToggle: () => void
}

export function ServiceCard({ service, open, onToggle }: ServiceCardProps) {
  const hasEndpoints = service.endpoints.length > 0

  return (
    <div className={`service-card ${open ? 'open' : ''}`}>
      <div className={`service-head ${hasEndpoints ? 'clickable' : ''}`} onClick={hasEndpoints ? onToggle : undefined}>
        <span className={`status-pill ${service.status}`}>{service.status === 'OK' ? 'OK' : 'ERR'}</span>
        <span className="service-code">{service.serviceCode}</span>
        {service.openapi ? <span className="service-flag">OpenAPI</span> : null}
        <span className="subsystem-summary">{hasEndpoints ? `${service.endpoints.length} endpoints` : ''}</span>
        {hasEndpoints ? <Chevron className="sub-chevron" /> : null}
      </div>
      {hasEndpoints && open ? (
        <div className="endpoint-list">
          {service.endpoints.map((e, i) => (
            <div className="endpoint-row" key={i}>
              <span className={`verb ${e.verb}`}>{e.verb}</span>
              <span className="endpoint-path mono">{e.path}</span>
              <span className="endpoint-summary">{e.summary}</span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
