import { describe, expect, it } from 'vitest'
import { applyFilters, buildPipeline, countViews, matchesView, type Filters } from './pipeline'
import { loadDemoData } from './loader'

const TODAY = '2026-12-15'
const ALL: Filters = { view: 'all', stage: 'all', staff: 'all', accountManager: 'all', range: 'all', sold: 'any', q: '' }

describe('buildPipeline', () => {
  it('puts a done job with an open callback in the callback stage', async () => {
    const data = await loadDemoData('default')
    const items = buildPipeline(data, TODAY)
    const original = data.callbacks.find((cb) => cb.status !== 'closed')
    expect(original).toBeDefined()
    const row = items.find((item) => item.key === original?.originalJobId)
    expect(row?.stage).toBe('callback')
    expect(row?.callbacks.length).toBeGreaterThan(0)
  })

  it('counts open callbacks and sold-not-scheduled jobs for the quick views', async () => {
    const data = await loadDemoData('default')
    const items = buildPipeline(data, TODAY)
    const counts = countViews(items)
    const openJobs = new Set(data.callbacks.filter((cb) => cb.status !== 'closed').map((cb) => cb.originalJobId))
    expect(counts.callbacks).toBe(openJobs.size)
    expect(items.filter((item) => matchesView(item, 'sold')).every((item) => item.stage === 'sold')).toBe(true)
  })
})

describe('applyFilters', () => {
  it('narrows by account manager', async () => {
    const data = await loadDemoData('default')
    const items = buildPipeline(data, TODAY)
    const manager = data.salespeople[0].id
    const filtered = applyFilters(items, { ...ALL, accountManager: manager }, TODAY)
    expect(filtered.length).toBeGreaterThan(0)
    expect(filtered.every((item) => item.accountManagerId === manager)).toBe(true)
  })

  it('narrows by staff member and search text together', async () => {
    const data = await loadDemoData('default')
    const items = buildPipeline(data, TODAY)
    const person = data.people[0].id
    const onPerson = applyFilters(items, { ...ALL, staff: person }, TODAY)
    expect(onPerson.every((item) => item.peopleIds.includes(person))).toBe(true)

    const client = items[0].client
    const searched = applyFilters(items, { ...ALL, q: client.slice(0, 4).toUpperCase() }, TODAY)
    expect(searched.some((item) => item.client === client)).toBe(true)
    expect(searched.every((item) => item.client.toLowerCase().includes(client.slice(0, 4).toLowerCase()))).toBe(true)
  })

  it('keeps only quotes sold in the last 7 days when the sold filter is set', async () => {
    const data = await loadDemoData('default')
    const items = buildPipeline(data, TODAY)
    const sold = applyFilters(items, { ...ALL, sold: 'last7' }, TODAY)
    expect(sold.length).toBeGreaterThan(0)
    expect(sold.every((item) => item.quote?.soldDate != null && item.quote.soldDate >= '2026-12-09')).toBe(true)
  })

  it('returns nothing when the view and stage do not overlap', async () => {
    const data = await loadDemoData('default')
    const items = buildPipeline(data, TODAY)
    expect(applyFilters(items, { ...ALL, view: 'callbacks', stage: 'lead' }, TODAY)).toEqual([])
  })
})
