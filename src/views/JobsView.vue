<template>
  <div v-if="data">
    <div class="d-flex flex-wrap align-center justify-space-between ga-3 mb-4">
      <div>
        <h1 class="text-h5">
          All jobs
        </h1>
        <div class="text-body-2 text-medium-emphasis">
          {{ rows.length }} of {{ data.jobs.length }} jobs
        </div>
      </div>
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

    <v-card
      class="pa-4 mb-4"
      rounded="xl"
    >
      <div class="filter-grid">
        <v-text-field
          v-model="search"
          class="filter-search"
          label="Search job ID, client, person, or notes"
          density="compact"
          variant="outlined"
          hide-details
          clearable
        />
        <v-select
          v-model="status"
          :items="STATUS_ITEMS"
          label="Status"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-text-field
          v-model="dateFrom"
          type="date"
          label="Date from"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-text-field
          v-model="dateTo"
          type="date"
          label="Date to"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-text-field
          v-model="sqFtMin"
          type="number"
          label="Min sq ft"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-text-field
          v-model="sqFtMax"
          type="number"
          label="Max sq ft"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-text-field
          v-model="totalMin"
          type="number"
          label="Min total billed ($)"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-text-field
          v-model="totalMax"
          type="number"
          label="Max total billed ($)"
          density="compact"
          variant="outlined"
          hide-details
        />
        <v-select
          v-model="films"
          class="filter-film"
          :items="filmItems"
          label="Film used"
          multiple
          chips
          closable-chips
          density="compact"
          variant="outlined"
          hide-details
        />
      </div>
      <div class="d-flex justify-end mt-2">
        <v-btn
          variant="text"
          @click="clearFilters"
        >
          Clear all filters
        </v-btn>
      </div>
    </v-card>

    <v-data-table
      :headers="HEADERS"
      :items="rows"
      item-value="id"
      :sort-by="[{ key: 'date', order: 'desc' }]"
      :items-per-page="25"
      density="comfortable"
      hover
      no-data-text="No jobs match these filters"
    >
      <template #[`item.date`]="{ item }">
        {{ item.date ? formatDay(item.date) : 'No date yet' }}
      </template>
      <template #[`item.client`]="{ item }">
        <div class="font-weight-medium">
          {{ item.client }}
        </div>
        <div class="text-caption text-medium-emphasis">
          {{ item.id }}
        </div>
      </template>
      <template #[`item.market`]="{ item }">
        {{ MARKET_LABELS[item.market] }}
      </template>
      <template #[`item.total`]="{ item }">
        {{ money(item.total) }}
      </template>
      <template #[`item.status`]="{ item }">
        <v-chip
          size="small"
          label
          :color="STATUS_COLOR[item.status]"
          :variant="item.status === 'done' ? 'outlined' : 'flat'"
        >
          {{ STATUS_LABEL[item.status] }}
        </v-chip>
      </template>
    </v-data-table>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useDemoData } from '../data/useDemoData'
import type { JobStatus } from '../data/types'
import { matchesMarket, MARKET_LABELS, type MarketChoice } from '../composables/useMarketFilter'
import { formatDay } from '../utils/dates'

const { data } = useDemoData()
const route = useRoute()

const market = ref<MarketChoice>('all')
const search = ref(typeof route.query.id === 'string' ? route.query.id : '')
const status = ref<'all' | 'open' | 'closed'>('all')
const dateFrom = ref('')
const dateTo = ref('')
const sqFtMin = ref<string | null>(null)
const sqFtMax = ref<string | null>(null)
const totalMin = ref<string | null>(null)
const totalMax = ref<string | null>(null)
const films = ref<string[]>([])

const STATUS_ITEMS = [
  { title: 'All statuses', value: 'all' },
  { title: 'Open (not closed)', value: 'open' },
  { title: 'Closed', value: 'closed' },
]
const STATUS_LABEL: Record<JobStatus, string> = { sold: 'Sold, no date', scheduled: 'Scheduled', partial: 'Partial', done: 'Closed' }
const STATUS_COLOR: Record<JobStatus, string | undefined> = { sold: '#8A4B00', scheduled: 'primary', partial: '#8A4B00', done: undefined }

const HEADERS = [
  { title: 'Date', key: 'date' },
  { title: 'Client', key: 'client' },
  { title: 'Market', key: 'market' },
  { title: 'Sq ft', key: 'sqft', align: 'end' as const },
  { title: 'Film', key: 'filmLabel', sortable: false },
  { title: 'People', key: 'personNames' },
  { title: 'Total billed', key: 'total', align: 'end' as const },
  { title: 'Status', key: 'status' },
]

const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const money = (value: number) => moneyFormat.format(value)

function toNumber(value: string | null): number | null {
  if (value === null || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

const filmItems = computed(() =>
  data.value?.skus.map((s) => ({ title: `${s.sku} · ${s.name}`, value: s.sku })) ?? [],
)

function clearFilters(): void {
  search.value = ''
  market.value = 'all'
  status.value = 'all'
  dateFrom.value = ''
  dateTo.value = ''
  sqFtMin.value = null
  sqFtMax.value = null
  totalMin.value = null
  totalMax.value = null
  films.value = []
}

const rows = computed(() => {
  const d = data.value
  if (!d) return []
  const q = search.value.trim().toLowerCase()
  const minSq = toNumber(sqFtMin.value)
  const maxSq = toNumber(sqFtMax.value)
  const minTotal = toNumber(totalMin.value)
  const maxTotal = toNumber(totalMax.value)

  return d.jobs
    .map((job) => ({
      job,
      people: d.people.filter((p) => job.assignedPeopleIds.includes(p.id)).map((p) => p.name),
    }))
    .filter(({ job, people }) => {
      const total = job.valueUsd
      const haystack = [job.id, job.client, job.notes, ...people, job.product, job.install, ...job.film.map((f) => f.sku)]
        .join(' ')
        .toLowerCase()
      return (!q || haystack.includes(q))
        && matchesMarket(market.value, job.market)
        && (status.value === 'all' || (status.value === 'closed') === (job.status === 'done'))
        && (!dateFrom.value || (job.date !== null && job.date >= dateFrom.value))
        && (!dateTo.value || (job.date !== null && job.date <= dateTo.value))
        && (minSq === null || job.sqft >= minSq)
        && (maxSq === null || job.sqft <= maxSq)
        && (minTotal === null || total >= minTotal)
        && (maxTotal === null || total <= maxTotal)
        && (films.value.length === 0 || job.film.some((f) => films.value.includes(f.sku)))
    })
    .map(({ job, people }) => ({
      id: job.id,
      date: job.date,
      client: job.client,
      market: job.market,
      sqft: job.sqft,
      filmLabel: job.film.map((f) => `${f.sku} ×${f.rolls}`).join(', ') || '—',
      personNames: people.length > 0 ? people.join(' + ') : 'Unassigned',
      total: job.valueUsd,
      status: job.status,
    }))
})
</script>

<style scoped>
.filter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}

.filter-search {
  grid-column: 1 / -1;
}

.filter-film {
  grid-column: span 2;
}
</style>
