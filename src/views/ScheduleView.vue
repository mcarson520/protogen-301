<template>
  <div v-if="view">
    <h1 class="text-h5 mb-4">
      Schedule · this week
    </h1>

    <v-alert
      v-if="!view.hasJobs"
      variant="tonal"
      class="mb-4"
      title="No installs this week"
      text="Booked installs show on this grid by day and time. Leads and quotes still waiting for a date are on All jobs."
    />

    <div
      v-if="isPhone"
      class="day-strip"
      role="group"
      aria-label="Choose a day"
    >
      <button
        v-for="day in view.days"
        :key="`pick-${day.date}`"
        type="button"
        class="day-strip__btn"
        :class="{ 'is-selected': day.date === activeDate, 'is-today': day.isToday }"
        :aria-pressed="day.date === activeDate"
        @click="selectedDate = day.date"
      >
        <span class="day-strip__name">{{ weekdayLetter(day.date) }}</span>
        <span class="day-strip__num">{{ dayNumber(day.date) }}</span>
      </button>
    </div>

    <div class="cal-scroll">
      <div
        class="cal"
        :class="{ 'is-phone': isPhone }"
      >
        <div class="cal-corner" />
        <div
          v-for="day in visibleDays"
          :key="`head-${day.date}`"
          class="cal-head-cell"
          :class="{ 'is-today': day.isToday }"
        >
          {{ formatDay(day.date) }}<span v-if="day.isToday"> · today</span>
        </div>

        <div
          class="cal-gutter"
          :style="{ height: `${gridHeight}px` }"
        >
          <div
            v-for="mark in hourMarks"
            :key="mark"
            class="cal-hour"
            :style="{ top: `${(mark - GRID_START) * PX_PER_MIN}px` }"
          >
            {{ hhmm(mark) }}
          </div>
        </div>

        <div
          v-for="day in visibleDays"
          :key="`col-${day.date}`"
          class="cal-col"
          :class="{ 'is-today': day.isToday }"
          :style="{ height: `${gridHeight}px` }"
        >
          <div
            v-for="mark in hourMarks"
            :key="mark"
            class="cal-line"
            :style="{ top: `${(mark - GRID_START) * PX_PER_MIN}px` }"
          />
          <button
            v-for="block in day.blocks"
            :key="block.row.job.id"
            type="button"
            class="cal-job"
            :class="[block.severity ? `sev-${block.severity}` : 'sev-none', { 'is-unassigned': block.row.unassigned }]"
            :style="block.style"
            @click="selectedId = block.row.job.id"
          >
            <span class="cal-job-id">{{ block.row.job.id }} · {{ block.row.job.client }}</span>
            <span class="cal-job-meta">
              {{ timeRange(block.row.job) }} · {{ block.row.personNames }}
            </span>
          </button>
        </div>
      </div>
    </div>

    <v-dialog
      v-model="isDialogOpen"
      max-width="520"
    >
      <v-card
        v-if="selected"
        class="pa-2"
      >
        <v-card-title class="text-wrap">
          {{ selected.job.id }} · {{ selected.job.client }}
        </v-card-title>
        <v-card-text>
          <p class="mb-2">
            {{ formatDay(selected.job.date ?? '') }} · {{ timeRange(selected.job) }} · {{ selected.job.sqft }} sq ft
          </p>
          <p class="mb-2">
            {{ selected.job.install }} {{ selected.job.product }}
            <span v-if="selected.job.dayCount > 1">· {{ selected.job.dayCount }}-day job</span>
          </p>
          <p class="mb-2">
            <StaffingProgress
              :available="selected.available"
              :needed="selected.job.minPeople"
            />
          </p>
          <p
            v-if="selected.job.notes"
            class="mb-2"
          >
            Notes: {{ selected.job.notes }}
          </p>
          <p
            v-for="flag in selected.flags"
            :key="flag.id"
            class="mb-1 font-weight-medium"
            :class="`text-${SEVERITY_THEME[flag.severity]}`"
          >
            {{ SEVERITY_LABEL[flag.severity] }}: {{ flag.title }}
          </p>
          <v-select
            class="mt-3"
            :model-value="selected.job.assignedPeopleIds"
            :items="peopleItems"
            label="Installers (1 to 2)"
            multiple
            chips
            density="compact"
            hide-details
            @update:model-value="(value: string[]) => selected && assignPeople(selected.job.id, value)"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            variant="text"
            :to="`/jobs/${selected.job.id}`"
          >
            Open job
          </v-btn>
          <v-btn
            variant="text"
            @click="selectedId = null"
          >
            Close
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useDemoData } from '../data/useDemoData'
import type { Job } from '../data/types'
import { computeFlags, type Flag, type Severity } from '../flags/flags'
import StaffingProgress from '../components/StaffingProgress.vue'
import { formatDay, shiftDate, startOfWeek } from '../utils/dates'

const GRID_START = 6 * 60
const GRID_END = 19 * 60
const PX_PER_MIN = 1.1
const MIN_BLOCK_PX = 44
const DEFAULT_LENGTH_MIN = 120
const gridHeight = (GRID_END - GRID_START) * PX_PER_MIN
const hourMarks = Array.from({ length: (GRID_END - GRID_START) / 60 }, (_, i) => GRID_START + i * 60)

const SEVERITY_RANK: Record<Severity, number> = { blocker: 0, warning: 1, headsUp: 2, unassigned: 3 }
const SEVERITY_LABEL: Record<Severity, string> = {
  blocker: 'Blocker',
  warning: 'Warning',
  headsUp: 'Heads-up',
  unassigned: 'Unassigned',
}
const SEVERITY_THEME: Record<Severity, string> = { blocker: 'error', warning: 'warning', headsUp: 'info', unassigned: 'primary' }

const { data, completeJobFlow } = useDemoData()
const route = useRoute()
const { width } = useDisplay()
const isPhone = computed(() => width.value < 600)
const selectedDate = ref<string | null>(null)

function weekdayLetter(date: string): string {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-US', { weekday: 'narrow' })
}

function dayNumber(date: string): number {
  return Number(date.slice(8))
}
const selectedId = ref<string | null>(typeof route.query.id === 'string' ? route.query.id : null)

watch(
  () => route.query.id,
  (id) => {
    selectedId.value = typeof id === 'string' ? id : null
  },
)

const isDialogOpen = computed({
  get: () => selected.value !== null,
  set: (open: boolean) => {
    if (!open) selectedId.value = null
  },
})

const peopleItems = computed(() => data.value?.people.map((p) => ({ title: p.name, value: p.id })) ?? [])

function assignPeople(jobId: string, assignedPeopleIds: string[]): void {
  completeJobFlow(jobId, { assignedPeopleIds }, data.value?.company.demoNow.slice(0, 10) ?? '')
}

function hhmm(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

function timeRange(job: Job): string {
  return job.end ? `${job.start}–${job.end}` : (job.start ?? '')
}

function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

onMounted(() => {
  if (selectedId.value) document.getElementById(`job-${selectedId.value}`)?.scrollIntoView({ block: 'center' })
})

// Lanes keep overlapping jobs side by side within one day column.
function layoutDay<T extends { startMin: number; endMin: number }>(rows: T[]): (T & { lane: number; lanes: number })[] {
  const laneEnds: number[] = []
  const placed = rows.map((row) => {
    let lane = laneEnds.findIndex((end) => end <= row.startMin)
    if (lane === -1) lane = laneEnds.push(0) - 1
    laneEnds[lane] = row.endMin
    return { ...row, lane }
  })
  return placed.map((row) => ({ ...row, lanes: Math.max(laneEnds.length, 1) }))
}

const selected = computed(() => rows.value.find((r) => r.job.id === selectedId.value) ?? null)

// Every open job in the Sunday–Saturday week that contains today.
const rows = computed(() => {
  const d = data.value
  if (!d) return []
  const today = d.company.demoNow.slice(0, 10)
  const { flags } = computeFlags(d, today)
  const weekStart = startOfWeek(today)
  const weekEnd = shiftDate(weekStart, 6)
  return d.jobs
    .filter((j): j is Job & { date: string; start: string } => j.date !== null && j.start !== null)
    .filter((j) => j.date >= weekStart && j.date <= weekEnd && j.status !== 'done')
    .map((job) => {
      const assigned = d.people.filter((p) => job.assignedPeopleIds.includes(p.id))
      const jobFlags: Flag[] = flags.filter((f) => f.id.includes(job.id) || f.title.includes(job.id))
      const worst = jobFlags.reduce<Severity | null>(
        (acc, f) => (acc === null || SEVERITY_RANK[f.severity] < SEVERITY_RANK[acc] ? f.severity : acc),
        null,
      )
      const startMin = toMinutes(job.start)
      const endMin = job.end ? toMinutes(job.end) : startMin + DEFAULT_LENGTH_MIN
      return {
        job,
        personNames: assigned.length > 0 ? assigned.map((p) => p.name).join(' + ') : 'Unassigned',
        unassigned: assigned.length === 0,
        available: assigned.filter((p) => p.todayStatus === 'available' || p.todayStatus === 'booked').length,
        flags: jobFlags,
        severity: worst,
        startMin: Math.max(startMin, GRID_START),
        endMin: Math.min(Math.max(endMin, startMin + 30), GRID_END),
      }
    })
})

const view = computed(() => {
  const d = data.value
  if (!d) return null
  const today = d.company.demoNow.slice(0, 10)
  const weekStart = startOfWeek(today)

  const days = Array.from({ length: 7 }, (_, i) => shiftDate(weekStart, i)).map((date) => {
    const dayRows = rows.value.filter((r) => r.job.date === date)
    const laid = layoutDay(dayRows.sort((a, b) => a.startMin - b.startMin))
    const blocks = laid.map((row) => {
      const top = (row.startMin - GRID_START) * PX_PER_MIN
      const height = Math.max((row.endMin - row.startMin) * PX_PER_MIN, MIN_BLOCK_PX)
      return {
        row,
        severity: row.severity,
        style: {
          top: `${top}px`,
          height: `${height}px`,
          left: `calc(${(row.lane / row.lanes) * 100}% + 3px)`,
          width: `calc(${100 / row.lanes}% - 6px)`,
        },
      }
    })
    return { date, isToday: date === today, blocks }
  })

  return { days, hasJobs: days.some((day) => day.blocks.length > 0) }
})

// On phones the grid shows one day at a time; the strip picks which one.
const activeDate = computed(() => selectedDate.value ?? view.value?.days.find((day) => day.isToday)?.date ?? view.value?.days[0]?.date ?? '')

const visibleDays = computed(() => {
  const days = view.value?.days ?? []
  if (!isPhone.value) return days
  return days.filter((day) => day.date === activeDate.value)
})
</script>

<style scoped>
.cal-scroll {
  overflow-x: auto;
  border-radius: 16px;
  background: rgb(var(--v-theme-surface));
  box-shadow: 0 1px 2px rgba(28, 43, 47, 0.06), 0 8px 24px -12px rgba(28, 43, 47, 0.18);
}

.cal {
  display: grid;
  grid-template-columns: 56px repeat(7, minmax(128px, 1fr));
  min-width: 1000px;
}

.cal-head-cell {
  padding: 12px 8px;
  text-align: center;
  font-weight: 500;
  border-bottom: 1px solid #dce6e7;
}

.cal-head-cell.is-today {
  color: rgb(var(--v-theme-primary));
  background: rgba(0, 97, 107, 0.06);
  font-weight: 700;
}

.cal.is-phone {
  grid-template-columns: 48px minmax(0, 1fr);
  min-width: 0;
}

.day-strip {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
  margin-bottom: 12px;
}

.day-strip__btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: 4px 0;
  border: 1px solid #dce6e7;
  border-radius: 12px;
  background: rgb(var(--v-theme-surface));
  color: #1c2b2f;
  font: inherit;
  cursor: pointer;
}

.day-strip__name {
  font-size: 12px;
  color: #4f6266;
}

.day-strip__num {
  font-size: 16px;
  font-weight: 600;
}

.day-strip__btn.is-today .day-strip__num {
  color: rgb(var(--v-theme-primary));
}

.day-strip__btn.is-selected {
  background: rgb(var(--v-theme-primary));
  border-color: rgb(var(--v-theme-primary));
  color: #ffffff;
}

.day-strip__btn.is-selected .day-strip__name,
.day-strip__btn.is-selected .day-strip__num {
  color: #ffffff;
}

.day-strip__btn:focus-visible {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.cal-gutter {
  position: relative;
}

.cal-hour {
  position: absolute;
  left: 0;
  right: 0;
  padding-left: 8px;
  font-size: 12px;
  color: #4f6266;
  transform: translateY(-7px);
}

.cal-col {
  position: relative;
  border-left: 1px solid #e4eced;
}

.cal-col.is-today {
  background: rgba(0, 97, 107, 0.03);
}

.cal-line {
  position: absolute;
  left: 0;
  right: 0;
  border-top: 1px solid #eef3f3;
}

.cal-job {
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow: hidden;
  padding: 6px 8px;
  border: 0;
  border-left: 4px solid rgb(var(--v-theme-primary));
  border-radius: 10px;
  background: #ffffff;
  box-shadow: 0 2px 6px -2px rgba(28, 43, 47, 0.25);
  text-align: left;
  font: inherit;
  color: #1c2b2f;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
}

.cal-job:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px -12px rgba(0, 97, 107, 0.6);
}

.cal-job:focus-visible {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.cal-job.sev-blocker {
  border-left-color: #b3261e;
}

.cal-job.sev-warning {
  border-left-color: #8a4b00;
}

.cal-job.sev-headsUp {
  border-left-color: #4f6266;
}

.cal-job.is-unassigned {
  background: #fbe9e7;
}

.cal-job-id {
  font-size: 12px;
  font-weight: 600;
  line-height: 1.25;
}

.cal-job-meta {
  font-size: 11px;
  color: #4f6266;
  line-height: 1.3;
}

@media (prefers-reduced-motion: reduce) {
  .cal-job {
    transition: none;
  }
}
</style>
