import { describe, expect, it } from 'vitest'
import type { DemoData } from '../data/types'
import { clearedJobBlockers, computeFlags } from './flags'

const files = import.meta.glob('../../data/*.json', { eager: true, import: 'default' }) as Record<string, unknown>
const read = <T>(name: string): T => files[`../../data/${name}`] as T

function loadDemo(): DemoData {
  const inventory = read<{ skus: DemoData['skus'] }>('film-inventory.json')
  return {
    company: read('company.json'),
    people: read<{ people: DemoData['people'] }>('people.json').people,
    salespeople: read<{ salespeople: DemoData['salespeople'] }>('salespeople.json').salespeople,
    jobs: read<{ jobs: DemoData['jobs'] }>('jobs.json').jobs,
    skus: inventory.skus,
    quotes: read<{ quotes: DemoData['quotes'] }>('quotes.json').quotes,
    callbacks: read<{ callbacks: DemoData['callbacks'] }>('callbacks.json').callbacks,
    leads: read<{ leads: DemoData['leads'] }>('leads.json').leads,
    requests: read<{ requests: DemoData['requests'] }>('requests.json').requests,
    weather: read('weather.json'),
  }
}

const TODAY = '2026-12-15'

describe('computeFlags on the demo data', () => {
  const data = loadDemo()
  const { flags } = computeFlags(data, TODAY)
  const ids = flags.map((f) => f.id)

  it('raises the blocker for the job with no one assigned today', () => {
    expect(ids).not.toContain('short-J-1042')
    expect(flags.find((f) => f.id === 'unassigned-J-1044')?.severity).toBe('blocker')
  })

  it('blocks today when the site is not confirmed and warns tomorrow', () => {
    expect(flags.find((f) => f.id === 'site-J-1046')?.severity).toBe('blocker')
    expect(flags.find((f) => f.id === 'site-J-1052')?.severity).toBe('warning')
  })

  it('blocks an exterior install when the forecast high is below freezing', () => {
    expect(flags.find((f) => f.id === 'exterior-temp-J-1051')?.severity).toBe('blocker')
  })

  it('warns about frost-prone interior glass on a cold night', () => {
    expect(flags.find((f) => f.id === 'frost-J-1054')?.severity).toBe('warning')
  })

  it("flags tomorrow's unassigned work as unassigned, and skips later-week gaps", () => {
    expect(flags.find((f) => f.id === 'unassigned-J-1055')).toBeUndefined()
  })

  it('flags new leads with no one assigned', () => {
    const leads = data.leads.map((l) => (l.id === 'L-501' ? { ...l, assignedTo: null } : l))
    const withGap = computeFlags({ ...data, leads }, TODAY).flags
    const flag = withGap.find((f) => f.id === 'lead-L-501')
    expect(flag?.severity).toBe('unassigned')
    expect(flag?.type).toBe('lead')
    expect(flags.find((f) => f.id === 'lead-L-502')).toBeUndefined()
  })

  it('raises the film, callback, and quote flags', () => {
    expect(ids).toContain('film-short-SEC-14CL-60')
    expect(ids).toContain('callback-CB-208')
    expect(ids).toContain('quote-Q-3117')
  })

  it('puts blockers first', () => {
    expect(flags[0].severity).toBe('blocker')
  })

  it('tags every flag with a type', () => {
    expect(flags.every((f) => f.type !== undefined)).toBe(true)
  })

  it('gives one film message per SKU', () => {
    const sec14 = flags.filter((f) => f.id.includes('SEC-14CL-60'))
    expect(sec14).toHaveLength(1)
  })
})

describe('computeFlags thresholds', () => {
  it('reports a job blocker as cleared when the change removes it, but not one that remains', () => {
    const before = computeFlags(loadDemo(), TODAY).flags
    const confirmed = loadDemo()
    confirmed.jobs = confirmed.jobs.map((j) => (j.id === 'J-1046' ? { ...j, siteAccessConfirmed: true } : j))
    const cleared = clearedJobBlockers(before, computeFlags(confirmed, TODAY).flags, 'J-1046')
    expect(cleared.map((f) => f.id)).toEqual(['site-J-1046'])
    expect(clearedJobBlockers(before, before, 'J-1046')).toEqual([])
  })

  it('does not count a same-type replacement blocker as completed', () => {
    const before = computeFlags(loadDemo(), TODAY).flags
    const oneAssigned = loadDemo()
    oneAssigned.jobs = oneAssigned.jobs.map((j) =>
      j.id === 'J-1044' ? { ...j, assignedPeopleIds: [oneAssigned.people[0].id] } : j,
    )
    const after = computeFlags(oneAssigned, TODAY).flags
    expect(after.some((f) => f.id === 'unassigned-J-1044')).toBe(false)
    expect(after.some((f) => f.id === 'short-J-1044')).toBe(true)
    expect(clearedJobBlockers(before, after, 'J-1044')).toEqual([])
  })

  it('clears the site blocker once the job is confirmed or moved off today', () => {
    const confirmed = loadDemo()
    confirmed.jobs = confirmed.jobs.map((j) => (j.id === 'J-1046' ? { ...j, siteAccessConfirmed: true } : j))
    expect(computeFlags(confirmed, TODAY).flags.some((f) => f.id === 'site-J-1046')).toBe(false)

    const moved = loadDemo()
    moved.jobs = moved.jobs.map((j) => (j.id === 'J-1046' ? { ...j, date: '2026-12-20' } : j))
    expect(computeFlags(moved, TODAY).flags.some((f) => f.id === 'site-J-1046')).toBe(false)
  })

  it('flags a big quote with no reply in 10+ days and skips a smaller one', () => {
    const data = loadDemo()
    data.quotes = [
      { ...data.quotes[0], id: 'Q-A', amountUsd: 20000, status: 'open', followedUp: false, sentOn: '2026-12-01' },
      { ...data.quotes[0], id: 'Q-B', amountUsd: 500, status: 'open', followedUp: false, sentOn: '2026-12-01' },
    ]
    const ids = computeFlags(data, TODAY).flags.map((f) => f.id)
    expect(ids).toContain('quote-Q-A')
    expect(ids).not.toContain('quote-Q-B')
  })

  it('does not flag a quote that is only close to expiring', () => {
    const data = loadDemo()
    data.quotes = [
      { ...data.quotes[0], id: 'Q-C', amountUsd: 500, status: 'open', followedUp: false, sentOn: TODAY, expiresOn: '2026-12-16' },
    ]
    expect(computeFlags(data, TODAY).flags.map((f) => f.id)).not.toContain('quote-Q-C')
  })

  it('flags an unassigned job tomorrow with the unassigned severity', () => {
    const data = loadDemo()
    const job = data.jobs.find((j) => j.id === 'J-1055')
    if (!job) throw new Error('fixture needs J-1055')
    job.date = '2026-12-16'
    job.assignedPeopleIds = []
    const flag = computeFlags(data, TODAY).flags.find((f) => f.id === 'unassigned-J-1055')
    expect(flag?.severity).toBe('unassigned')
    expect(flag?.type).toBe('people')
  })

  it('does not flag frost at exactly 32°F', () => {
    const data = loadDemo()
    const job = data.jobs.find((j) => j.install === 'interior' && j.glassCanFrost)
    if (!job) throw new Error('fixture needs a frost-prone interior job')
    job.date = TODAY
    data.weather.forecast[job.baseId] = [{ date: TODAY, highF: 40, lowF: 32, condition: 'clear' }]
    expect(computeFlags(data, TODAY).flags.map((f) => f.id)).not.toContain(`frost-${job.id}`)
  })

  it('flags an exterior job when the forecast high is below 32°F', () => {
    const data = loadDemo()
    const job = data.jobs.find((j) => j.install === 'exterior')
    if (!job) throw new Error('fixture needs an exterior job')
    job.date = TODAY
    data.weather.forecast[job.baseId] = [{ date: TODAY, highF: 28, lowF: 8, condition: 'snow' }]
    const flag = computeFlags(data, TODAY).flags.find((f) => f.id === `exterior-temp-${job.id}`)
    expect(flag?.severity).toBe('blocker')
  })

  it('blocks a job when an assigned installer is out and names them, not the generic short flag', () => {
    const data = loadDemo()
    const job = data.jobs.find((j) => j.id === 'J-1041')
    if (!job) throw new Error('fixture needs J-1041')
    job.assignedPeopleIds = ['P01', 'P06']
    job.minPeople = 2
    data.people = data.people.map((p) =>
      p.id === 'P01' ? { ...p, todayStatus: 'out_sick' } : p.id === 'P06' ? { ...p, todayStatus: 'available' } : p,
    )
    const { flags } = computeFlags(data, TODAY)
    const flag = flags.find((f) => f.id === 'out-J-1041')
    expect(flag?.severity).toBe('blocker')
    expect(flag?.title).toBe(`J-1041 is short: ${data.people.find((p) => p.id === 'P01')?.name} is out`)
    expect(flag?.action).toBe('Assign an installer')
    expect(flags.some((f) => f.id === 'short-J-1041')).toBe(false)
  })

  it('blocks a job for an assigned installer who is out even when the minimum is still met', () => {
    const data = loadDemo()
    const job = data.jobs.find((j) => j.id === 'J-1041')
    if (!job) throw new Error('fixture needs J-1041')
    job.assignedPeopleIds = ['P01', 'P06']
    job.minPeople = 1
    data.people = data.people.map((p) => (p.id === 'P01' ? { ...p, todayStatus: 'out_sick' } : p))
    expect(computeFlags(data, TODAY).flags.some((f) => f.id === 'out-J-1041')).toBe(true)
  })
})
