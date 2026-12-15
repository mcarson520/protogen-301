<template>
  <div v-if="data">
    <div class="mb-3">
      <h1 class="text-h5">
        All jobs
      </h1>
      <div class="text-body-2 text-medium-emphasis">
        Showing {{ rows.length }} of {{ items.length }} jobs, quotes and leads
      </div>
    </div>

    <div class="toggle-scroll mb-4">
      <v-btn-toggle
        :model-value="filters.view"
        mandatory
        density="comfortable"
        variant="outlined"
        divided
        aria-label="Quick views"
        @update:model-value="(value: string) => setParam('view', value)"
      >
        <v-btn
          v-for="view in QUICK_VIEWS"
          :key="view"
          :value="view"
          class="quick-view"
        >
          {{ QUICK_VIEW_TITLE[view] }} · {{ counts[view] }}
        </v-btn>
      </v-btn-toggle>
    </div>

    <v-card
      v-if="!isPhone"
      class="pa-4 mb-4"
      rounded="xl"
    >
      <JobFilters
        v-bind="filterProps"
        :people="data.people"
        :salespeople="data.salespeople"
        :active="activeFilterCount > 0"
        @set="onSet"
        @reset="resetFilters"
      />
    </v-card>

    <div
      v-else
      class="mb-4"
    >
      <v-btn
        block
        variant="outlined"
        min-height="44"
        @click="sheetOpen = true"
      >
        Filters{{ activeFilterCount ? ` (${activeFilterCount})` : '' }}
      </v-btn>
      <v-dialog
        v-model="sheetOpen"
        fullscreen
      >
        <v-card class="pa-4">
          <div class="d-flex align-center justify-space-between mb-4">
            <h2 class="text-h6">
              Filters
            </h2>
            <v-btn
              variant="text"
              min-height="44"
              @click="sheetOpen = false"
            >
              Close
            </v-btn>
          </div>
          <JobFilters
            v-bind="filterProps"
            :people="data.people"
            :salespeople="data.salespeople"
            :active="activeFilterCount > 0"
            @set="onSet"
            @reset="resetFilters"
          />
          <v-btn
            block
            color="primary"
            class="mt-6 flex-grow-0"
            min-height="44"
            @click="sheetOpen = false"
          >
            Show {{ rows.length }} {{ rows.length === 1 ? 'result' : 'results' }}
          </v-btn>
        </v-card>
      </v-dialog>
    </div>

    <v-card
      v-if="rows.length === 0"
      class="pa-6 text-center"
      rounded="xl"
    >
      <h2 class="text-h6 mb-1">
        {{ filters.view === 'all' && items.length === 0 ? 'No jobs yet' : EMPTY_TITLE[filters.view] }}
      </h2>
      <p class="text-body-2 text-medium-emphasis mb-4">
        {{ activeFilterCount ? 'Nothing matches the current filters.' : EMPTY_HINT[filters.view] }}
      </p>
      <v-btn
        v-if="activeFilterCount || filters.view !== 'all'"
        variant="outlined"
        min-height="44"
        @click="clearFilters"
      >
        Clear filters
      </v-btn>
      <v-btn
        v-else
        variant="outlined"
        min-height="44"
        to="/"
      >
        Back to Today
      </v-btn>
    </v-card>

    <v-table
      v-else-if="!isPhone"
      class="job-table bg-surface"
      density="comfortable"
    >
      <thead>
        <tr>
          <th>Customer</th>
          <th>Stage</th>
          <th>Date and time</th>
          <th>Installer</th>
          <th>Account manager</th>
          <th class="text-right">
            Value
          </th>
          <th>Badges</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="item in rows"
          :key="item.key"
          class="job-row"
          tabindex="0"
          @click="open(item)"
          @keydown.enter="open(item)"
        >
          <td>
            <div class="font-weight-medium">
              {{ item.client }}
            </div>
            <div class="text-caption text-medium-emphasis">
              {{ item.key }}
            </div>
          </td>
          <td>
            <v-chip
              size="small"
              label
              :color="STAGE_COLOR[item.stage]"
            >
              {{ STAGE_TITLE[item.stage] }}
            </v-chip>
          </td>
          <td>{{ dateLabel(item) }}</td>
          <td>{{ peopleLabel(item) }}</td>
          <td>{{ item.accountManager ?? '—' }}</td>
          <td class="text-right">
            {{ valueLabel(item) }}
          </td>
          <td>
            <div class="d-flex flex-wrap ga-1">
              <v-chip
                v-for="badge in badgesFor(item)"
                :key="badge.label"
                size="small"
                variant="tonal"
                label
                :color="badge.color"
              >
                {{ badge.label }}
              </v-chip>
            </div>
          </td>
        </tr>
      </tbody>
    </v-table>

    <div
      v-else
      class="d-flex flex-column ga-3"
    >
      <v-card
        v-for="item in rows"
        :key="item.key"
        link
        class="pa-4"
        @click="open(item)"
      >
        <div class="d-flex justify-space-between align-start ga-2">
          <div class="font-weight-medium">
            {{ item.client }}
          </div>
          <v-chip
            size="small"
            label
            :color="STAGE_COLOR[item.stage]"
          >
            {{ STAGE_TITLE[item.stage] }}
          </v-chip>
        </div>
        <div class="text-body-2 mt-1">
          {{ dateLabel(item) }}
        </div>
        <div class="text-body-2 text-medium-emphasis">
          {{ peopleLabel(item) }} · {{ valueLabel(item) }}
        </div>
        <div
          v-if="badgesFor(item).length"
          class="d-flex flex-wrap ga-1 mt-2"
        >
          <v-chip
            v-for="badge in badgesFor(item)"
            :key="badge.label"
            size="small"
            variant="tonal"
            label
            :color="badge.color"
          >
            {{ badge.label }}
          </v-chip>
        </div>
      </v-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import JobFilters from '../components/JobFilters.vue'
import { useDemoData } from '../data/useDemoData'
import {
  applyFilters,
  buildPipeline,
  countViews,
  QUICK_VIEWS,
  QUICK_VIEW_TITLE,
  STAGES,
  STAGE_TITLE,
  type DateRange,
  type Filters,
  type PipelineItem,
  type QuickView,
  type SoldRange,
  type Stage,
} from '../data/pipeline'
import { formatDay } from '../utils/dates'

const { data } = useDemoData()
const route = useRoute()
const router = useRouter()
const { width } = useDisplay()
const isPhone = computed(() => width.value < 600)
const sheetOpen = ref(false)

const DEFAULTS = { view: 'all', stage: 'all', staff: 'all', accountManager: 'all', range: 'all', sold: 'any', q: '' }
const STAGE_CHOICES: (Stage | 'all')[] = ['all', ...STAGES]
const RANGE_CHOICES: DateRange[] = ['all', 'week', 'next30', 'earlier']
const SOLD_CHOICES: SoldRange[] = ['any', 'last7']

const EMPTY_TITLE: Record<QuickView, string> = {
  all: 'No jobs match these filters',
  quotes: 'No quotes to chase',
  sold: 'No sold jobs waiting for a date',
  unassigned: 'Nothing is unassigned',
  callbacks: 'No open callbacks',
}

// What would normally appear in each view, shown when it's empty.
const EMPTY_HINT: Record<QuickView, string> = {
  all: 'Leads, quotes, and sold jobs show here as they come in.',
  quotes: 'Quotes with no reply in 10+ days, or expiring within 5 days, show here.',
  sold: 'Sold jobs without an install date show here.',
  unassigned: 'Jobs with no installer yet show here.',
  callbacks: 'Callbacks logged on a job show here until they are closed.',
}

const STAGE_COLOR: Record<Stage, string | undefined> = {
  lead: 'info',
  quote: 'primary',
  sold: 'secondary',
  scheduled: 'success',
  done: undefined,
  callback: 'warning',
}

const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

// Reads a URL value and falls back to the default when it isn't a known option.
function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

const today = computed(() => data.value?.company.demoNow.slice(0, 10) ?? '')
const items = computed(() => (data.value ? buildPipeline(data.value, today.value) : []))
const counts = computed(() => countViews(items.value))
const nameById = computed(() => new Map(data.value?.people.map((p) => [p.id, p.name]) ?? []))

const filters = computed<Filters>(() => ({
  view: pick(route.query.view, QUICK_VIEWS, 'all'),
  stage: pick(route.query.stage, STAGE_CHOICES, 'all'),
  staff: pick(route.query.staff, ['all', ...(data.value?.people.map((p) => p.id) ?? [])], 'all'),
  accountManager: pick(route.query.accountManager, ['all', ...(data.value?.salespeople.map((s) => s.id) ?? [])], 'all'),
  range: pick(route.query.range, RANGE_CHOICES, 'all'),
  sold: pick(route.query.sold, SOLD_CHOICES, 'any'),
  q: typeof route.query.q === 'string' ? route.query.q : '',
}))

const rows = computed(() => applyFilters(items.value, filters.value, today.value))

const filterProps = computed(() => ({
  stage: filters.value.stage,
  staff: filters.value.staff,
  accountManager: filters.value.accountManager,
  range: filters.value.range,
  sold: filters.value.sold,
  q: filters.value.q,
}))

const activeFilterCount = computed(
  () =>
    (['stage', 'staff', 'accountManager', 'range', 'sold'] as const).filter((key) => filters.value[key] !== 'all' && filters.value[key] !== 'any').length +
    (filters.value.q ? 1 : 0),
)

// Every filter lives in the URL. Typing replaces the entry so the back button isn't flooded.
function setParam(key: string, value: string, replace = false): void {
  const isDefault = value === DEFAULTS[key as keyof typeof DEFAULTS]
  const query = { ...route.query, [key]: isDefault ? undefined : value }
  if (replace) router.replace({ query })
  else router.push({ query })
}

function onSet(key: 'stage' | 'staff' | 'accountManager' | 'range' | 'sold' | 'q', value: string): void {
  setParam(key, value, key === 'q')
}

function clearFilters(): void {
  sheetOpen.value = false
  router.push({ path: '/jobs' })
}

// Resets the filter controls but keeps the quick view (Callbacks, Quotes, etc.) the user is on.
function resetFilters(): void {
  const query = { ...route.query }
  for (const key of ['stage', 'staff', 'accountManager', 'range', 'sold', 'q']) delete query[key]
  router.push({ query })
}

function open(item: PipelineItem): void {
  router.push(`/jobs/${encodeURIComponent(item.key)}`)
}

function money(value: number): string {
  return moneyFormat.format(value)
}

function valueLabel(item: PipelineItem): string {
  return item.kind === 'lead' ? '—' : money(item.valueUsd)
}

function dateLabel(item: PipelineItem): string {
  if (item.date) return item.start ? `${formatDay(item.date)} · ${item.start}` : formatDay(item.date)
  if (item.kind === 'lead') return item.noteDate ? `Added ${formatDay(item.noteDate)}` : 'No date'
  if (item.kind === 'quote' && item.noteDate) return `Sent ${formatDay(item.noteDate)}`
  return 'No date yet'
}

function peopleLabel(item: PipelineItem): string {
  if (item.kind === 'lead') return item.owner ?? 'Not assigned'
  if (item.kind === 'quote') return '—'
  if (item.peopleIds.length === 0) return 'Nobody yet'
  return item.peopleIds.map((id) => nameById.value.get(id) ?? id).join(', ')
}

interface Badge {
  label: string
  color: string
}

function badgesFor(item: PipelineItem): Badge[] {
  const badges: Badge[] = []
  if (item.openCallbacks > 0) badges.push({ label: 'Callback open', color: 'warning' })
  if (item.accessNotConfirmed) badges.push({ label: 'Access not confirmed', color: 'warning' })
  if (item.quoteToChase) badges.push({ label: 'Chase quote', color: 'warning' })
  if (item.unassigned) badges.push({ label: 'Unassigned', color: 'primary' })
  return badges
}
</script>

<style scoped>
.quick-view {
  flex: 0 0 auto;
}

.job-row {
  cursor: pointer;
}

.job-row:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
}
</style>
