import type { DemoData } from './types'
import type { Flag } from '../flags/flags'

export const EDITS_KEY = 'morning-ops-board:demo-edits'

export type Collection = 'people' | 'jobs' | 'skus' | 'quotes' | 'callbacks' | 'leads' | 'requests'

// Each collection's record key. Film SKUs are keyed by `sku`, everything else by `id`.
const KEY_FIELD: Record<Collection, string> = {
  people: 'id',
  jobs: 'id',
  skus: 'sku',
  quotes: 'id',
  callbacks: 'id',
  leads: 'id',
  requests: 'id',
}

export type Edits = Partial<Record<Collection, Record<string, Record<string, unknown>>>> & {
  checkedBlockers?: string[]
  // Blockers cleared by a flow, kept on Today as checked rows.
  completedBlockers?: Flag[]
}

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function defaultStorage(): KeyValueStorage | undefined {
  return typeof localStorage === 'undefined' ? undefined : localStorage
}

export function readEdits(storage = defaultStorage()): Edits {
  const raw = storage?.getItem(EDITS_KEY)
  if (!raw) return {}
  try {
    return JSON.parse(raw) as Edits
  } catch {
    return {}
  }
}

export function writeEdits(edits: Edits, storage = defaultStorage()): void {
  storage?.setItem(EDITS_KEY, JSON.stringify(edits))
}

export function clearEdits(storage = defaultStorage()): void {
  storage?.removeItem(EDITS_KEY)
}

export function recordEdit(edits: Edits, collection: Collection, id: string, patch: Record<string, unknown>): Edits {
  const bucket = edits[collection] ?? {}
  return {
    ...edits,
    [collection]: { ...bucket, [id]: { ...bucket[id], ...patch } },
  }
}

export function applyEdits(data: DemoData, edits: Edits): DemoData {
  const merged = { ...data }
  for (const collection of Object.keys(KEY_FIELD) as Collection[]) {
    const changes = edits[collection]
    if (!changes) continue
    const keyField = KEY_FIELD[collection]
    const rows = data[collection] as unknown as Array<Record<string, unknown>>
    Object.assign(merged, {
      [collection]: rows.map((row) => {
        const patch = changes[String(row[keyField])]
        return patch ? { ...row, ...patch } : row
      }),
    })
  }
  return merged
}
