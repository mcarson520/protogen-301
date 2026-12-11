<template>
  <div v-if="view">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <h1 class="text-h5">
        Jobs · next 7 days
      </h1>
      <v-btn-toggle
        v-model="market"
        mandatory
        density="comfortable"
        variant="outlined"
        divided
        aria-label="Market filter"
      >
        <v-btn
          v-for="(label, value) in MARKET_LABELS"
          :key="value"
          :value="value"
          :text="label"
        />
      </v-btn-toggle>
    </div>

    <v-alert
      v-if="view.days.length === 0"
      type="info"
      variant="tonal"
      :title="market === 'all' ? 'No installs scheduled this week' : `No ${MARKET_LABELS[market].toLowerCase()} jobs this week`"
    >
      <v-btn
        v-if="market !== 'all'"
        variant="text"
        class="mt-2 px-0"
        @click="market = 'all'"
      >
        Clear filter
      </v-btn>
    </v-alert>

    <section
      v-for="day in view.days"
      :key="day.date"
      class="mb-6"
      :aria-labelledby="`day-${day.date}`"
    >
      <h2
        :id="`day-${day.date}`"
        class="text-subtitle-1 font-weight-medium mb-2"
      >
        {{ formatDay(day.date) }}<span v-if="day.date === view.today"> · today</span>
      </h2>

      <v-card
        v-for="row in day.rows"
        :id="`job-${row.job.id}`"
        :key="row.job.id"
        class="mb-3"
        variant="outlined"
        :class="{ 'focus-job': row.job.id === focusId }"
      >
        <v-card-item>
          <div class="d-flex align-center flex-wrap ga-2 mb-1">
            <span class="text-subtitle-1 font-weight-medium">{{ row.job.id }} · {{ row.job.client }}</span>
            <v-chip
              size="small"
              label
            >
              {{ MARKET_LABELS[row.job.market] }}
            </v-chip>
            <v-chip
              v-if="row.unassigned"
              size="small"
              label
              color="#B3261E"
              variant="flat"
            >
              Unassigned
            </v-chip>
            <v-chip
              v-if="row.job.dayCount > 1"
              size="small"
              label
            >
              {{ row.job.dayCount }}-day job
            </v-chip>
          </div>
          <div class="text-body-2">
            {{ row.job.start }}{{ row.job.end ? `–${row.job.end}` : '' }} · {{ row.job.sqft }} sq ft ·
            {{ row.job.install }} {{ row.job.product }}
          </div>
          <div class="text-body-2">
            Crew: {{ row.crewName }} · Available installers: {{ row.available }} of {{ row.job.minCrew }} needed
          </div>
          <div
            v-if="row.job.notes"
            class="text-body-2"
          >
            Notes: {{ row.job.notes }}
          </div>
          <div
            v-for="flag in row.flags"
            :key="flag.id"
            class="text-body-2 mt-1"
            :style="{ color: SEVERITY_COLOR[flag.severity] }"
          >
            {{ SEVERITY_LABEL[flag.severity] }}: {{ flag.title }}
          </div>
        </v-card-item>
        <v-card-actions>
          <v-select
            :model-value="row.job.crewId"
            :items="crewItems"
            label="Crew"
            density="compact"
            hide-details
            style="max-width: 280px"
            @update:model-value="(value) => assignCrew(row.job.id, value)"
          />
        </v-card-actions>
      </v-card>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useDemoData } from '../data/useDemoData'
import { matchesMarket, MARKET_LABELS, type MarketChoice } from '../composables/useMarketFilter'
import { computeFlags, type Severity } from '../flags/flags'
import { formatDay, shiftDate } from '../utils/dates'

const { data, updateRecord } = useDemoData()
const route = useRoute()
const market = ref<MarketChoice>('all')
const focusId = computed(() => (typeof route.query.id === 'string' ? route.query.id : null))

const SEVERITY_LABEL: Record<Severity, string> = { blocker: 'Blocker', warning: 'Warning', headsUp: 'Heads-up' }
const SEVERITY_COLOR: Record<Severity, string> = { blocker: '#B3261E', warning: '#8A4B00', headsUp: '#4F6266' }

const crewItems = computed(() => [
  { title: 'Unassigned', value: null },
  ...(data.value?.crews.map((c) => ({ title: `${c.name} (${c.id})`, value: c.id })) ?? []),
])

function assignCrew(jobId: string, crewId: string | null): void {
  updateRecord('jobs', jobId, { crewId })
}

onMounted(() => {
  if (focusId.value) document.getElementById(`job-${focusId.value}`)?.scrollIntoView({ block: 'center' })
})

const view = computed(() => {
  const d = data.value
  if (!d) return null
  const today = d.company.demoNow.slice(0, 10)
  const weekEnd = shiftDate(today, 6)
  const { flags } = computeFlags(d, today)

  const days = Array.from({ length: 7 }, (_, i) => shiftDate(today, i)).map((date) => {
    const rows = d.jobs
      .filter((j) => j.date === date && j.status !== 'done' && matchesMarket(market.value, j.market))
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((job) => {
        const crew = d.crews.find((c) => c.id === job.crewId)
        return {
          job,
          crewName: crew?.name ?? 'Unassigned',
          unassigned: job.crewId === null,
          available: d.people.filter((p) => p.crewId === job.crewId && p.status === 'available').length,
          flags: flags.filter((f) => f.id.includes(job.id) || f.title.includes(job.id)),
        }
      })
    return { date, rows }
  }).filter((day) => day.rows.length > 0)

  return { today, weekEnd, days }
})
</script>

<style scoped>
.focus-job {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
