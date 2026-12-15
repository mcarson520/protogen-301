import { computed, ref } from 'vue'
import { applyEdits, clearEdits, readEdits, recordEdit, writeEdits, type Collection, type Edits } from './edits'
import { getScenario, loadDemoData, type Scenario } from './loader'
import type { DemoData } from './types'
import { clearedJobBlockers, computeFlags } from '../flags/flags'
import { unassignOutInstallers } from './availability'

const LOAD_ERROR = "We couldn't load the demo data. Check your connection, then try again."

const status = ref<'loading' | 'ready' | 'error'>('loading')
const raw = ref<DemoData | null>(null)
const edits = ref<Edits>(readEdits())
const scenario = ref<Scenario>('default')

const data = computed(() => (raw.value ? unassignOutInstallers(applyEdits(raw.value, edits.value)) : null))

async function load(): Promise<void> {
  status.value = 'loading'
  try {
    scenario.value = getScenario(window.location.search)
    raw.value = await loadDemoData(scenario.value)
    status.value = 'ready'
  } catch (err) {
    console.error(err)
    status.value = 'error'
  }
}

function updateRecord(collection: Collection, id: string, patch: Record<string, unknown>): void {
  edits.value = recordEdit(edits.value, collection, id, patch)
  writeEdits(edits.value)
}

const checkedBlockers = computed(() => edits.value.checkedBlockers ?? [])
const completedBlockers = computed(() => edits.value.completedBlockers ?? [])

function setBlockerChecked(flagId: string, checked: boolean): void {
  const current = checkedBlockers.value.filter((id) => id !== flagId)
  edits.value = {
    ...edits.value,
    checkedBlockers: checked ? [...current, flagId] : current,
    // Unchecking a row cleared by a flow removes it from Today.
    completedBlockers: checked ? completedBlockers.value : completedBlockers.value.filter((f) => f.id !== flagId),
  }
  writeEdits(edits.value)
}

// Updates a job and keeps any blocker that the change clears on Today as a checked row.
function completeJobFlow(jobId: string, patch: Record<string, unknown>, today: string): void {
  const before = data.value ? computeFlags(data.value, today).flags : []
  updateRecord('jobs', jobId, patch)
  const after = data.value ? computeFlags(data.value, today).flags : []
  const cleared = clearedJobBlockers(before, after, jobId)
  if (cleared.length === 0) return
  const clearedIds = cleared.map((f) => f.id)
  edits.value = {
    ...edits.value,
    completedBlockers: [...completedBlockers.value.filter((f) => !clearedIds.includes(f.id)), ...cleared],
    checkedBlockers: [...checkedBlockers.value.filter((id) => !clearedIds.includes(id)), ...clearedIds],
  }
  writeEdits(edits.value)
}

// Clears saved edits and returns to the sample day without a page refresh.
async function resetDemo(): Promise<void> {
  clearEdits()
  edits.value = {}
  const url = new URL(window.location.href)
  url.searchParams.delete('scenario')
  window.history.replaceState(null, '', url.toString())
  await load()
}

export function useDemoData() {
  return {
    status,
    data,
    scenario,
    errorMessage: LOAD_ERROR,
    load,
    updateRecord,
    checkedBlockers,
    completedBlockers,
    setBlockerChecked,
    completeJobFlow,
    resetDemo,
  }
}
