import { daysBetween, shiftDate } from '../utils/dates'
import type { Callback, DemoData, Job, Lead, Market, Quote } from './types'

export type Stage = 'lead' | 'quote' | 'sold' | 'scheduled' | 'done' | 'callback'
export type QuickView = 'all' | 'quotes' | 'sold' | 'unassigned' | 'callbacks'
export type DateRange = 'all' | 'week' | 'next30' | 'earlier'
export type SoldRange = 'any' | 'last7'

export const STAGE_TITLE: Record<Stage, string> = {
  lead: 'Lead',
  quote: 'Quote',
  sold: 'Sold',
  scheduled: 'Scheduled',
  done: 'Done',
  callback: 'Callback',
}

export const STAGES: Stage[] = ['lead', 'quote', 'sold', 'scheduled', 'done', 'callback']

export const QUICK_VIEW_TITLE: Record<QuickView, string> = {
  all: 'All',
  quotes: 'Quotes to chase',
  sold: 'Sold not scheduled',
  unassigned: 'Unassigned',
  callbacks: 'Open callbacks',
}

export const QUICK_VIEWS: QuickView[] = ['all', 'quotes', 'sold', 'unassigned', 'callbacks']

// One row on the All jobs page. A job, an open quote, a won quote without a job, or a lead.
export interface PipelineItem {
  key: string
  kind: 'job' | 'quote' | 'lead'
  stage: Stage
  client: string
  market: Market
  date: string | null
  start: string | null
  noteDate: string | null
  valueUsd: number
  peopleIds: string[]
  unassigned: boolean
  // Salesperson name, for leads only.
  owner: string | null
  // Salesperson name. Set for jobs and leads; quotes without a job have none.
  accountManager: string | null
  // Salesperson id matching accountManager, used by the account manager filter.
  accountManagerId: string | null
  accessNotConfirmed: boolean
  quoteToChase: boolean
  callbacks: Callback[]
  openCallbacks: number
  job: Job | null
  quote: Quote | null
  lead: Lead | null
}

export interface Filters {
  view: QuickView
  stage: Stage | 'all'
  staff: string | 'all'
  accountManager: string | 'all'
  range: DateRange
  sold: SoldRange
  q: string
}

function quoteToChase(q: Quote, today: string, data: DemoData): boolean {
  const { quoteNoResponseDays, quoteExpiryWarningDays } = data.company.thresholds
  const quietDays = daysBetween(q.lastContactOn ?? q.sentOn, today)
  const daysToExpiry = daysBetween(today, q.expiresOn)
  return quietDays >= quoteNoResponseDays || (daysToExpiry >= 0 && daysToExpiry <= quoteExpiryWarningDays)
}

function quoteItem(q: Quote, stage: 'quote' | 'sold', toChase: boolean): PipelineItem {
  return {
    key: q.id,
    kind: 'quote',
    stage,
    client: q.client,
    market: q.market,
    date: null,
    start: null,
    noteDate: stage === 'sold' ? (q.soldDate ?? null) : q.sentOn,
    valueUsd: q.amountUsd,
    peopleIds: [],
    unassigned: false,
    owner: null,
    accountManager: null,
    accountManagerId: null,
    accessNotConfirmed: false,
    quoteToChase: toChase,
    callbacks: [],
    openCallbacks: 0,
    job: null,
    quote: q,
    lead: null,
  }
}

function leadItem(lead: Lead, salesNameById: Map<string, string>): PipelineItem {
  return {
    key: lead.id,
    kind: 'lead',
    stage: 'lead',
    client: lead.client,
    market: lead.market,
    date: null,
    start: null,
    noteDate: lead.createdOn,
    valueUsd: 0,
    peopleIds: [],
    unassigned: lead.assignedTo === null,
    owner: lead.assignedTo === null ? null : (salesNameById.get(lead.assignedTo) ?? lead.assignedTo),
    accountManager: lead.assignedTo === null ? null : (salesNameById.get(lead.assignedTo) ?? lead.assignedTo),
    accountManagerId: lead.assignedTo,
    accessNotConfirmed: false,
    quoteToChase: false,
    callbacks: [],
    openCallbacks: 0,
    job: null,
    quote: null,
    lead,
  }
}

// Every job moves through stages. Quotes and leads that haven't become jobs yet are
// their own rows. Callbacks hang off the job they came from (originalJobId).
export function buildPipeline(data: DemoData, today: string): PipelineItem[] {
  const items: PipelineItem[] = []
  const salesNameById = new Map(data.salespeople.map((s) => [s.id, s.name]))

  for (const job of data.jobs) {
    const callbacks = data.callbacks.filter((cb) => cb.originalJobId === job.id)
    const openCallbacks = callbacks.filter((cb) => cb.status !== 'closed').length
    const quote = data.quotes.find((q) => q.status === 'won' && q.client === job.client) ?? null
    const stage: Stage =
      job.status === 'sold'
        ? 'sold'
        : job.status === 'done'
          ? openCallbacks > 0
            ? 'callback'
            : 'done'
          : 'scheduled'

    items.push({
      key: job.id,
      kind: 'job',
      stage,
      client: job.client,
      market: job.market,
      date: job.date,
      start: job.start,
      noteDate: quote?.soldDate ?? null,
      valueUsd: job.valueUsd,
      peopleIds: job.assignedPeopleIds,
      unassigned: job.status !== 'done' && job.assignedPeopleIds.length === 0,
      owner: null,
      accountManager: salesNameById.get(job.accountManagerId) ?? null,
      accountManagerId: job.accountManagerId,
      accessNotConfirmed: job.status !== 'done' && job.date !== null && job.siteAccessConfirmed !== true,
      quoteToChase: false,
      callbacks,
      openCallbacks,
      job,
      quote,
      lead: null,
    })
  }

  for (const q of data.quotes) {
    if (q.status === 'lost') continue
    if (q.status === 'won') {
      if (!data.jobs.some((j) => j.client === q.client)) items.push(quoteItem(q, 'sold', false))
      continue
    }
    items.push(quoteItem(q, 'quote', quoteToChase(q, today, data)))
  }

  for (const lead of data.leads) items.push(leadItem(lead, salesNameById))

  return items.sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999') || a.client.localeCompare(b.client))
}

export function matchesView(item: PipelineItem, view: QuickView): boolean {
  switch (view) {
    case 'all':
      return true
    case 'quotes':
      return item.quoteToChase
    case 'sold':
      return item.stage === 'sold' && item.date === null
    case 'unassigned':
      return item.unassigned
    case 'callbacks':
      return item.openCallbacks > 0
  }
}

export function countViews(items: PipelineItem[]): Record<QuickView, number> {
  const counts = {} as Record<QuickView, number>
  for (const view of QUICK_VIEWS) counts[view] = items.filter((item) => matchesView(item, view)).length
  return counts
}

function inRange(item: PipelineItem, range: DateRange, today: string): boolean {
  if (range === 'all') return true
  if (item.date === null) return false
  if (range === 'earlier') return item.date < today
  if (range === 'next30') return item.date >= today && item.date <= shiftDate(today, 30)
  // This week: Monday through Saturday
  const dow = new Date(`${today}T12:00:00Z`).getUTCDay()
  const monday = shiftDate(today, -((dow + 6) % 7))
  return item.date >= monday && item.date <= shiftDate(monday, 5)
}

export function applyFilters(items: PipelineItem[], f: Filters, today: string): PipelineItem[] {
  const needle = f.q.trim().toLowerCase()
  const weekAgo = shiftDate(today, -6)
  return items.filter(
    (item) =>
      matchesView(item, f.view) &&
      (f.stage === 'all' || item.stage === f.stage) &&
      (f.staff === 'all' || item.peopleIds.includes(f.staff)) &&
      (f.accountManager === 'all' || item.accountManagerId === f.accountManager) &&
      inRange(item, f.range, today) &&
      // Same rule as the This-week Sold tile: a quote signed in the last 7 days.
      (f.sold === 'any' || (item.quote?.soldDate != null && item.quote.soldDate >= weekAgo && item.quote.soldDate <= today)) &&
      (needle === '' || item.client.toLowerCase().includes(needle)),
  )
}
