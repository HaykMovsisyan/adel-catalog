// Mirrors the actual shape of /catalogue-data/{instance}/index.json as produced
// by the RIA X-Road-catalogue-collector. Verified against a live ISAADemo pull —
// this is not documented anywhere upstream, so keep this in sync if the collector
// version changes.

export type MemberClass = 'GOV' | 'PVT' | (string & {})

export type ServiceStatus = 'OK' | 'ERROR'

export interface Endpoint {
  verb: string
  path: string
  summary: string
  description: string
}

export interface RestService {
  serviceCode: string
  status: ServiceStatus
  /** Relative path to a stored OpenAPI doc, or "" if none / fetch failed. */
  openapi: string
  endpoints: Endpoint[]
}

export interface SoapMethod {
  serviceCode: string
  serviceVersion: string
  methodStatus: ServiceStatus
  /** Relative path to the stored WSDL. */
  wsdl: string
}

export interface Subsystem {
  xRoadInstance: string
  memberClass: MemberClass
  memberCode: string
  subsystemCode: string
  subsystemStatus: ServiceStatus
  servicesStatus: ServiceStatus
  methods: SoapMethod[]
  services: RestService[]
}

export type CatalogueIndex = Subsystem[]

/**
 * The raw schema only has OK/ERROR at the subsystem level — it doesn't
 * distinguish "reachable but publishes nothing" from other states. This
 * derived status fills that gap for the UI (see useCatalogueData).
 */
export type DisplayStatus = 'OK' | 'ERROR' | 'EMPTY'

export function subsystemDisplayStatus(item: Subsystem): DisplayStatus {
  if (item.subsystemStatus === 'ERROR') return 'ERROR'
  if (item.services.length === 0 && item.methods.length === 0) return 'EMPTY'
  return 'OK'
}
