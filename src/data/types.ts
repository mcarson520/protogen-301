export type Market = 'residential' | 'commercial'
export type Line = 'solar' | 'safety' | 'decorative'
export type JobStatus = 'scheduled' | 'partial' | 'done'

export interface Base {
  id: string
  name: string
}

export interface Company {
  name: string
  tagline: string
  demoNow: string
  bases: Base[]
  thresholds: {
    callbackTargetDays: number
    bigQuoteUsd: number
    quoteNoResponseDays: number
    quoteExpiryWarningDays: number
    earlyStartTime: string
    exteriorMinGlassTempF: number
  }
  assumptions: string[]
}

export interface Crew {
  id: string
  name: string
  baseId: string
  truck: string
  lift: boolean
  skills: string[]
}

export interface Person {
  id: string
  name: string
  crewId: string | null
  baseId: string
  role: 'lead' | 'installer' | 'floater'
  status: 'available' | 'out'
  note: string
}

export interface JobFilm {
  sku: string
  rolls: number
}

export interface Job {
  id: string
  client: string
  market: Market
  product: Line
  install: 'interior' | 'exterior'
  sqft: number
  date: string
  start: string
  end: string | null
  baseId: string
  crewId: string | null
  minCrew: number
  status: JobStatus
  lift: boolean
  siteAccessRequired: boolean
  siteAccessConfirmed: boolean | null
  film: JobFilm[]
  materialCostUsd: number
  laborCostUsd: number
  markupUsd: number
  filmNeededBy: string | null
  dayCount: number
  carryOverFrom: string | null
  carryOverTo: string | null
  notes: string
}

export interface FilmSku {
  sku: string
  name: string
  line: Line
  onHand: number
  reorderPoint: number
  reorderRequested?: boolean
}

export interface Quote {
  id: string
  client: string
  market: Market
  line: Line
  amountUsd: number
  sentOn: string
  expiresOn: string
  status: 'open' | 'won' | 'lost'
  lastContactOn: string | null
  followedUp: boolean
  followUpNote?: string
}

export interface Callback {
  id: string
  client: string
  baseId: string
  market: Market
  openedOn: string
  issue: string
  status: 'open' | 'scheduled' | 'closed'
  crewId: string | null
  scheduledFor: string | null
  closedOn: string | null
}

export interface ForecastDay {
  date: string
  highF: number
  lowF: number
  condition: string
}

export interface Weather {
  updatedAt: string
  forecast: Record<string, ForecastDay[]>
}

export interface DemoData {
  company: Company
  crews: Crew[]
  people: Person[]
  jobs: Job[]
  skus: FilmSku[]
  quotes: Quote[]
  callbacks: Callback[]
  weather: Weather
}
