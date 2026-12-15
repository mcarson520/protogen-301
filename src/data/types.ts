export type Market = 'residential' | 'commercial'
export type Line = 'solar' | 'safety' | 'decorative'
export type JobStatus = 'sold' | 'scheduled' | 'partial' | 'done'
export type IssueType = 'bubbles' | 'edge_lift' | 'haze_curing' | 'contamination' | 'peeling' | 'scratch'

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
    callbackChartMinimum: number
    bigQuoteUsd: number
    quoteNoResponseDays: number
    quoteExpiryWarningDays: number
    earlyStartTime: string
    exteriorMinGlassTempF: number
    frostRiskLowF: number
  }
  assumptions: string[]
}

export interface Person {
  id: string
  name: string
  employment: 'full_time' | 'on_call'
  role: 'installer'
  baseId: string
  liftCertified: boolean
  todayStatus: 'available' | 'booked' | 'unavailable' | 'out_sick'
  note: string
}

export interface JobFilm {
  sku: string
  rolls: number
}

export interface Job {
  id: string
  client: string
  clientPhone: string
  market: Market
  product: Line
  install: 'interior' | 'exterior'
  sqft: number
  date: string | null
  start: string | null
  end: string | null
  baseId: string
  assignedPeopleIds: string[]
  accountManagerId: string
  minPeople: number
  status: JobStatus
  lift: boolean
  siteAccessConfirmed: boolean | null
  accessNote: string
  glassCanFrost: boolean
  film: JobFilm[]
  valueUsd: number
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
  box: string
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
  soldDate?: string
  lastContactOn: string | null
  followedUp: boolean
  followUpNote?: string
}

export interface Callback {
  id: string
  originalJobId: string
  client: string
  baseId: string
  market: Market
  openedOn: string
  issue: string
  issueType: IssueType
  status: 'open' | 'scheduled' | 'closed'
  personId: string | null
  scheduledFor: string | null
  closedOn: string | null
}

export interface Lead {
  id: string
  client: string
  market: Market
  line: Line
  createdOn: string
  source: string
  status: 'new' | 'contacted' | 'quoted'
  // Salesperson id (see Salesperson). Installers are never assigned to a lead.
  assignedTo: string | null
}

export interface Salesperson {
  id: string
  name: string
  role: 'Sales'
}

export interface Request {
  id: string
  from: 'owner' | 'secretary'
  fromName: string
  fromRole: string
  kind: 'approval' | 'report' | 'meeting' | 'reply'
  title: string
  detail: string
  dueOn: string
  dueTime: string
  status: 'open' | 'done' | 'snoozed'
  snoozedUntil: string | null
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
  people: Person[]
  salespeople: Salesperson[]
  jobs: Job[]
  skus: FilmSku[]
  quotes: Quote[]
  callbacks: Callback[]
  leads: Lead[]
  requests: Request[]
  weather: Weather
}
