import { describe, expect, it } from 'vitest'
import type { DemoData } from '../data/types'
import { computeFlags } from './flags'

const files = import.meta.glob('../../data/*.json', { eager: true, import: 'default' }) as Record<string, unknown>
const read = <T>(name: string): T => files[`../../data/${name}`] as T

function loadDemo(): DemoData {
  const crews = read<{ crews: DemoData['crews']; people: DemoData['people'] }>('crews.json')
  const inventory = read<{ skus: DemoData['skus'] }>('film-inventory.json')
  return {
    company: read('company.json'),
    crews: crews.crews,
    people: crews.people,
    jobs: read<{ jobs: DemoData['jobs'] }>('jobs.json').jobs,
    skus: inventory.skus,
    quotes: read<{ quotes: DemoData['quotes'] }>('quotes.json').quotes,
    callbacks: read<{ callbacks: DemoData['callbacks'] }>('callbacks.json').callbacks,
    weather: read('weather.json'),
  }
}

const TODAY = '2026-12-15'

describe('computeFlags on the demo data', () => {
  const data = loadDemo()
  const { flags } = computeFlags(data, TODAY)
  const ids = flags.map((f) => f.id)

  it('raises the two blockers from the brief', () => {
    expect(ids).toContain('short-crew-J-1042')
    expect(ids).toContain('no-crew-J-1044')
    expect(flags.filter((f) => f.severity === 'blocker')).toHaveLength(2)
  })

  it('heads up on the library lift job when the crew is not lift-certified', () => {
    expect(ids).toContain('lift-J-1058')
    expect(flags.find((f) => f.id === 'lift-J-1058')?.severity).toBe('headsUp')
  })

  it('raises the film, site access, callback, and quote flags', () => {
    expect(ids).toContain('film-short-SEC-14CL-60')
    expect(ids).toContain('site-access-J-1052')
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

  it('flags an exterior job in a cold forecast as a blocker on the day', () => {
    const data = loadDemo()
    const job = data.jobs.find((j) => j.install === 'exterior')
    if (!job) throw new Error('fixture needs an exterior job')
    job.date = TODAY
    data.weather.forecast[job.baseId] = [{ date: TODAY, highF: 19, lowF: 8, condition: 'snow' }]
    const flag = computeFlags(data, TODAY).flags.find((f) => f.id === `exterior-temp-${job.id}`)
    expect(flag?.severity).toBe('blocker')
  })
})
