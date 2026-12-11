import { describe, expect, it } from 'vitest'
import type { DemoData } from '../data/types'
import { computeFlags } from './flags'

const files = import.meta.glob('../../data/*.json', { eager: true, import: 'default' }) as Record<string, unknown>
const read = <T>(name: string): T => files[`../../data/${name}`] as T

function loadDemo(): DemoData {
  const inventory = read<{ skus: DemoData['skus'] }>('film-inventory.json')
  return {
    company: read('company.json'),
    people: read<{ people: DemoData['people'] }>('people.json').people,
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

  it('warns about unassigned work later in the week', () => {
    expect(flags.find((f) => f.id === 'unassigned-J-1055')?.severity).toBe('warning')
  })

  it('raises the film, callback, and quote flags', () => {
    expect(ids).toContain('film-short-SEC-14CL-60')
    expect(ids).toContain('callback-CB-208')
    expect(ids).toContain('quote-Q-3117')
  })

  it('puts blockers first', () => {
    expect(flags[0].severity).toBe('blocker')
    expect(flags[flags.length - 1].severity).toBe('headsUp')
  })

  it('gives one film message per SKU', () => {
    const sec14 = flags.filter((f) => f.id.includes('SEC-14CL-60'))
    expect(sec14).toHaveLength(1)
  })
})

describe('computeFlags thresholds', () => {
  it('flags a quote that expires within the warning window and skips one outside it', () => {
    const data = loadDemo()
    data.quotes = [
      { ...data.quotes[0], id: 'Q-A', amountUsd: 500, status: 'open', followedUp: false, expiresOn: '2026-12-20' },
      { ...data.quotes[0], id: 'Q-B', amountUsd: 500, status: 'open', followedUp: false, expiresOn: '2026-12-21' },
    ]
    const ids = computeFlags(data, TODAY).flags.map((f) => f.id)
    expect(ids).toContain('quote-Q-A')
    expect(ids).not.toContain('quote-Q-B')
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

  it('counts an out-sick person as not present and blocks when below the minimum', () => {
    const data = loadDemo()
    const job = data.jobs.find((j) => j.id === 'J-1041')
    if (!job) throw new Error('fixture needs J-1041')
    job.assignedPeopleIds = ['P01', 'P06']
    job.minPeople = 2
    data.people = data.people.map((p) => (p.id === 'P01' ? { ...p, todayStatus: 'out_sick' } : p))
    const flag = computeFlags(data, TODAY).flags.find((f) => f.id === 'short-J-1041')
    expect(flag?.severity).toBe('blocker')
  })
})
