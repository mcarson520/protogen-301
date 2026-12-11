<template>
  <div v-if="view">
    <h1 class="text-h5 mb-1">
      Callbacks
    </h1>
    <p class="text-body-2 mb-4">
      Warranty callbacks not yet closed. Target is {{ view.target }} days.
    </p>

    <v-alert
      v-if="view.rows.length === 0"
      type="success"
      variant="tonal"
      title="No open callbacks — nice."
    />

    <v-card
      v-for="row in view.rows"
      :key="row.id"
      class="mb-3"
      variant="outlined"
      :class="{ 'focus-card': row.id === focusId }"
    >
      <v-card-item>
        <div class="d-flex align-center flex-wrap ga-2 mb-1">
          <span class="text-subtitle-1 font-weight-medium">{{ row.id }} · {{ row.client }}</span>
          <v-chip
            size="small"
            label
            :color="row.overdue ? '#8A4B00' : undefined"
            :variant="row.overdue ? 'flat' : 'outlined'"
          >
            {{ row.daysOpen }} days open{{ row.overdue ? ' · overdue' : '' }}
          </v-chip>
          <v-chip
            v-if="row.status === 'scheduled'"
            size="small"
            label
          >
            Scheduled {{ row.scheduledFor }}
          </v-chip>
        </div>
        <div class="text-body-2">
          {{ row.issue }}
        </div>
        <div class="text-body-2">
          Opened {{ row.openedOn }} · {{ row.baseName }}
        </div>
      </v-card-item>

      <v-card-actions class="flex-wrap ga-2">
        <v-select
          v-model="drafts[row.id].crewId"
          :items="crewItems"
          label="Crew"
          density="compact"
          hide-details
          style="max-width: 240px"
        />
        <v-text-field
          v-model="drafts[row.id].date"
          type="date"
          label="Date"
          density="compact"
          hide-details
          style="max-width: 180px"
        />
        <v-btn
          variant="tonal"
          color="primary"
          :disabled="!drafts[row.id].crewId || !drafts[row.id].date"
          @click="schedule(row.id)"
        >
          Schedule
        </v-btn>
        <v-btn
          variant="text"
          @click="close(row.id)"
        >
          Mark closed
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useDemoData } from '../data/useDemoData'
import { inMarket } from '../composables/useMarketFilter'
import { daysBetween } from '../utils/dates'

const { data, updateRecord } = useDemoData()
const route = useRoute()
const focusId = computed(() => (typeof route.query.id === 'string' ? route.query.id : null))

const drafts = reactive<Record<string, { crewId: string | null; date: string }>>({})

const crewItems = computed(() => data.value?.crews.map((c) => ({ title: `${c.name} (${c.id})`, value: c.id })) ?? [])

function schedule(id: string): void {
  const draft = drafts[id]
  updateRecord('callbacks', id, { status: 'scheduled', crewId: draft.crewId, scheduledFor: draft.date })
}

function close(id: string): void {
  const today = data.value?.company.demoNow.slice(0, 10) ?? null
  updateRecord('callbacks', id, { status: 'closed', closedOn: today })
}

onMounted(() => {
  if (focusId.value) document.getElementById(focusId.value)?.scrollIntoView({ block: 'center' })
})

const view = computed(() => {
  const d = data.value
  if (!d) return null
  const today = d.company.demoNow.slice(0, 10)
  const target = d.company.thresholds.callbackTargetDays
  const rows = d.callbacks
    .filter((c) => c.status !== 'closed' && inMarket(c.market))
    .map((c) => {
      const daysOpen = daysBetween(c.openedOn, today)
      drafts[c.id] ??= { crewId: c.crewId, date: c.scheduledFor ?? '' }
      return {
        ...c,
        daysOpen,
        overdue: daysOpen > target && c.status === 'open',
        baseName: d.company.bases.find((b) => b.id === c.baseId)?.name ?? c.baseId,
      }
    })
    .sort((a, b) => b.daysOpen - a.daysOpen)
  return { rows, target }
})
</script>

<style scoped>
.focus-card {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
