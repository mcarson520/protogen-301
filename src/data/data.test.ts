import { describe, expect, it } from 'vitest'
import { applyEdits, clearEdits, EDITS_KEY, readEdits, recordEdit, writeEdits } from './edits'
import { getScenario, loadDemoData } from './loader'
import type { DemoData } from './types'

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  }
}

describe('getScenario', () => {
  it('selects the empty day only for ?scenario=empty', () => {
    expect(getScenario('?scenario=empty')).toBe('empty')
    expect(getScenario('?scenario=other')).toBe('default')
    expect(getScenario('')).toBe('default')
  })
})

describe('loadDemoData', () => {
  it('assembles the full week from the split files', async () => {
    const data = await loadDemoData('default')
    expect(data.people).toHaveLength(11)
    expect(data.leads).toHaveLength(18)
    expect(data.requests.length).toBeGreaterThan(0)
    expect(data.quotes.length).toBeGreaterThan(0)
  })

  it('loads the empty-day scenario with no quotes or callbacks', async () => {
    const data = await loadDemoData('empty')
    expect(data.quotes).toHaveLength(0)
    expect(data.callbacks).toHaveLength(0)
  })
})

describe('demo edits', () => {
  const data = {
    company: {},
    people: [],
    jobs: [{ id: 'J-1044', assignedPeopleIds: [] }, { id: 'J-1041', assignedPeopleIds: ['P01'] }],
    skus: [{ sku: 'SEC-8CL-60', onHand: 4 }],
    quotes: [],
    callbacks: [],
    weather: {},
  } as unknown as DemoData

  it('merges a recorded edit onto the matching record only', () => {
    const edits = recordEdit({}, 'jobs', 'J-1044', { assignedPeopleIds: ['P02'] })
    const merged = applyEdits(data, edits)
    expect(merged.jobs[0]).toEqual({ id: 'J-1044', assignedPeopleIds: ['P02'] })
    expect(merged.jobs[1]).toBe(data.jobs[1])
  })

  it('keys film SKUs by sku and does not mutate the loaded data', () => {
    const edits = recordEdit({}, 'skus', 'SEC-8CL-60', { onHand: 7 })
    const merged = applyEdits(data, edits)
    expect(merged.skus[0].onHand).toBe(7)
    expect(data.skus[0].onHand).toBe(4)
  })

  it('round-trips through storage and treats corrupt storage as no edits', () => {
    const storage = memoryStorage()
    writeEdits(recordEdit({}, 'jobs', 'J-1044', { assignedPeopleIds: ['P02'] }), storage)
    expect(readEdits(storage).jobs?.['J-1044']).toEqual({ assignedPeopleIds: ['P02'] })

    clearEdits(storage)
    expect(storage.getItem(EDITS_KEY)).toBeNull()

    storage.setItem(EDITS_KEY, '{not json')
    expect(readEdits(storage)).toEqual({})
  })
})
