import { computed, ref } from 'vue'
import { applyEdits, clearEdits, readEdits, recordEdit, writeEdits, type Collection, type Edits } from './edits'
import { getScenario, loadDemoData, type Scenario } from './loader'
import type { DemoData } from './types'

const LOAD_ERROR = "We couldn't load the demo data. Check your connection, then try again."

const status = ref<'loading' | 'ready' | 'error'>('loading')
const raw = ref<DemoData | null>(null)
const edits = ref<Edits>(readEdits())
const scenario = ref<Scenario>('default')

const data = computed(() => (raw.value ? applyEdits(raw.value, edits.value) : null))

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

function setBlockerChecked(flagId: string, checked: boolean): void {
  const current = checkedBlockers.value.filter((id) => id !== flagId)
  edits.value = { ...edits.value, checkedBlockers: checked ? [...current, flagId] : current }
  writeEdits(edits.value)
}

function resetDemo(): void {
  clearEdits()
  edits.value = {}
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
    setBlockerChecked,
    resetDemo,
  }
}
