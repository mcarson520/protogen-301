<template>
  <div v-if="view">
    <h1 class="text-h5 mb-1">
      Today · {{ formatDate(view.today) }}
    </h1>
    <p class="text-body-1 mb-6">
      Good morning David
    </p>

    <section
      aria-labelledby="who-needs-you"
      class="mb-8"
    >
      <h2
        id="who-needs-you"
        class="text-h6 mb-3"
      >
        Who needs you today
      </h2>

      <v-alert
        v-if="requestItems.length === 0"
        variant="tonal"
        title="Nobody's waiting on you right now."
      />
      <ul
        v-else
        class="request-list"
      >
        <li
          v-for="request in requestItems"
          :key="request.id"
          class="request-row"
        >
          <input
            :id="`req-${request.id}`"
            type="checkbox"
            class="request-check"
            @change="markDone(request.id)"
          >
          <label
            :for="`req-${request.id}`"
            class="request-text"
          >
            <span class="text-body-1 font-weight-medium">{{ request.title }}</span>
            <span class="text-body-2 text-medium-emphasis">
              {{ request.fromName }}, {{ request.fromRole }} · {{ dueLabel(request) }}
            </span>
          </label>
          <v-btn
            variant="outlined"
            min-height="44"
            :aria-label="`Snooze till tomorrow: ${request.title}`"
            @click="snoozeTillTomorrow(request.id)"
          >
            Snooze till tomorrow
          </v-btn>
        </li>
      </ul>
    </section>

    <div class="kpi-strip mb-8">
      <v-card
        v-for="kpi in view.kpis"
        :key="kpi.label"
        :to="kpi.to"
        class="kpi-card lift pa-5"
      >
        <div class="text-overline text-medium-emphasis">
          {{ kpi.label }}
        </div>
        <div class="text-h3 num font-weight-bold my-1">
          {{ kpi.value }}
        </div>
        <div class="text-body-2 text-medium-emphasis">
          {{ kpi.hint }}
        </div>
      </v-card>
    </div>

    <section
      aria-labelledby="act-now"
      class="mb-8"
    >
      <h2
        id="act-now"
        class="text-h6 mb-3"
      >
        Act now
      </h2>
      <div>
        <v-alert
          v-if="view.flags.length === 0"
          type="success"
          variant="flat"
          title="All clear for today"
          :text="`Checked ${view.jobsChecked} ${view.jobsChecked === 1 ? 'job' : 'jobs'} scheduled today. Nothing needs a decision before installers head out.`"
        />

        <div class="d-flex flex-column ga-3">
          <v-card
            v-for="flag in shownFlags"
            :key="flag.id"
            :to="flagLink(flag)"
            variant="outlined"
            :class="['flag-card', `flag-card--${flag.severity}`]"
          >
            <div class="pa-4">
              <div class="d-flex align-center flex-wrap ga-2 mb-1">
                <v-chip
                  :color="SEVERITY_THEME[flag.severity]"
                  variant="flat"
                  size="small"
                  label
                >
                  {{ SEVERITY_LABEL[flag.severity] }}
                </v-chip>
                <span class="text-subtitle-1 font-weight-medium">{{ flag.title }}</span>
              </div>
              <p class="text-body-2">
                {{ flag.detail }}
              </p>
              <p class="text-body-2 font-weight-medium mt-1">
                Do this: {{ flag.action }}
              </p>
            </div>
          </v-card>
        </div>
        <v-btn
          v-if="others.length > 3"
          class="mt-2"
          variant="text"
          color="primary"
          min-height="44"
          :aria-expanded="showAllFlags"
          @click="showAllFlags = !showAllFlags"
        >
          {{ showAllFlags ? 'Show fewer' : `Show ${others.length - 3} more` }}
        </v-btn>
      </div>
    </section>

    <section aria-labelledby="this-week">
      <h2
        id="this-week"
        class="text-h6 mb-3"
      >
        This week at a glance
      </h2>

      <div class="kpi-strip mb-8">
        <v-card
          :to="'/quotes'"
          class="kpi-card lift pa-5"
        >
          <div class="text-overline text-medium-emphasis">
            Leads, last 7 days
          </div>
          <div class="text-h3 num font-weight-bold my-1">
            {{ view.thisWeek.leads.count }}
          </div>
          <div class="text-body-2 text-medium-emphasis">
            <span class="num">{{ view.thisWeek.leads.unassigned }}</span> not assigned yet
          </div>
        </v-card>

        <v-card
          :to="'/quotes'"
          class="kpi-card lift pa-5"
        >
          <div class="text-overline text-medium-emphasis">
            Quoted, last 7 days
          </div>
          <div class="text-h3 num font-weight-bold my-1">
            {{ formatUsd(view.thisWeek.quoted.usd) }}
          </div>
          <div class="text-body-2 text-medium-emphasis">
            <span class="num">{{ view.thisWeek.quoted.count }}</span> quotes sent
          </div>
        </v-card>

        <v-card
          :to="'/quotes'"
          class="kpi-card lift pa-5"
        >
          <div class="text-overline text-medium-emphasis">
            Sold, last 7 days
          </div>
          <div class="text-h3 num font-weight-bold my-1">
            {{ formatUsd(view.thisWeek.sold.usd) }}
          </div>
          <div class="text-body-2 text-medium-emphasis">
            <span class="num">{{ view.thisWeek.sold.count }}</span> sold,
            <span class="num">{{ view.thisWeek.sold.unscheduled }}</span> not scheduled yet
          </div>
        </v-card>

        <v-card
          :to="'/schedule'"
          class="kpi-card lift pa-5"
        >
          <div class="text-overline text-medium-emphasis">
            Jobs installing, Mon–Sat
          </div>
          <div class="text-h3 num font-weight-bold my-1">
            {{ view.thisWeek.installing.count }}
          </div>
          <div
            class="day-bars"
            aria-hidden="true"
          >
            <div
              v-for="day in view.thisWeek.installing.days"
              :key="day.date"
              class="day-bar"
            >
              <div
                class="day-bar-fill"
                :style="{ height: barHeight(day.count) }"
              />
              <span class="text-caption text-medium-emphasis">{{ dayLabel(day.date) }}</span>
            </div>
          </div>
        </v-card>
      </div>

      <h3 class="text-subtitle-1 font-weight-bold mb-3">
        For review
      </h3>
    </section>

    <section>
      <v-card
        class="mb-4"
        variant="flat"
        color="surface"
        border
      >
        <v-card-title class="text-subtitle-1">
          Yesterday ({{ formatDate(view.yesterday) }})
        </v-card-title>
        <v-card-text>
          <p v-if="view.yesterdayJobs.length === 0">
            No jobs were scheduled yesterday.
          </p>
          <p v-else>
            <span class="num">{{ view.doneYesterday.length }}</span> jobs closed,
            <span class="num">{{ view.sqftYesterday.toLocaleString('en-US') }}</span> sq ft installed.
          </p>
          <ul
            v-if="view.partialYesterday.length"
            class="ml-5"
          >
            <li
              v-for="job in view.partialYesterday"
              :key="job.id"
            >
              {{ job.id }} {{ job.client }} is unfinished. {{ job.notes }}
            </li>
          </ul>
        </v-card-text>
      </v-card>

      <v-row>
        <v-col
          cols="12"
          md="6"
        >
          <h3 class="text-subtitle-1 font-weight-bold mb-2">
            People and jobs
          </h3>
          <v-alert
            v-if="view.jobRows.length === 0"
            variant="tonal"
            title="No installs scheduled today"
            :text="view.nextDate ? `Next install is ${formatDate(view.nextDate)}.` : 'Nothing is scheduled ahead.'"
          />
          <v-table
            v-else
            density="compact"
          >
            <thead>
              <tr>
                <th>Job</th>
                <th>People</th>
                <th>Available</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in view.jobRows"
                :key="row.job.id"
              >
                <td>
                  <span class="font-weight-medium">{{ row.job.id }}</span> {{ row.job.client }}
                  <span class="text-body-2"> · {{ row.job.start }}</span>
                </td>
                <td>
                  <v-chip
                    v-if="row.unassigned"
                    size="small"
                    label
                    color="error"
                    variant="flat"
                  >
                    Unassigned
                  </v-chip>
                  <span v-else>{{ row.personNames }}</span>
                </td>
                <td class="num">
                  {{ row.available }} of {{ row.job.minPeople }} needed
                </td>
              </tr>
            </tbody>
          </v-table>
          <p
            v-if="view.outPeople.length"
            class="mt-3 text-body-2"
          >
            Out today: {{ view.outPeople.map((p) => p.name).join(', ') }}
          </p>
        </v-col>

        <v-col
          cols="12"
          md="6"
        >
          <h3 class="text-subtitle-1 font-weight-bold mb-2">
            Film on hand
          </h3>
          <v-table density="compact">
            <thead>
              <tr>
                <th>SKU</th>
                <th class="text-end">
                  On hand
                </th>
                <th class="text-end">
                  Needed this week
                </th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="row in view.filmRows"
                :key="row.sku"
              >
                <td>{{ row.name }}</td>
                <td class="num text-end">
                  {{ row.onHand }}
                </td>
                <td class="num text-end">
                  {{ row.needed }}
                </td>
                <td>{{ row.status }}</td>
              </tr>
            </tbody>
          </v-table>
        </v-col>
      </v-row>

      <v-row class="mt-2">
        <v-col
          cols="12"
          md="6"
        >
          <h3 class="text-subtitle-1 font-weight-bold mb-2">
            Open callbacks
          </h3>
          <p v-if="view.callbacks.length === 0">
            No open callbacks.
          </p>
          <v-list
            v-else
            density="compact"
          >
            <v-list-item
              v-for="cb in view.callbacks"
              :key="cb.id"
              :title="`${cb.id} ${cb.client}`"
              :subtitle="`${cb.issue} · open ${cb.daysOpen} days`"
              :to="{ path: '/callbacks', query: { id: cb.id } }"
            />
          </v-list>
        </v-col>
        <v-col
          cols="12"
          md="6"
        >
          <h3 class="text-subtitle-1 font-weight-bold mb-2">
            Quotes to chase
          </h3>
          <p v-if="view.quotes.length === 0">
            No open quotes need a nudge.
          </p>
          <v-list
            v-else
            density="compact"
          >
            <v-list-item
              v-for="q in view.quotes"
              :key="q.id"
              :title="`${q.id} ${q.client} · $${q.amountUsd.toLocaleString('en-US')}`"
              :subtitle="`Expires ${formatDate(q.expiresOn)}`"
              :to="{ path: '/quotes', query: { id: q.id } }"
            />
          </v-list>
        </v-col>
      </v-row>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDemoData } from '../data/useDemoData'
import { formatDueTime, prioritizeRequests } from '../data/requests'
import type { Request } from '../data/types'
import { computeFlags, type Flag, type Severity } from '../flags/flags'

const { data, updateRecord } = useDemoData()

const SEVERITY_LABEL: Record<Severity, string> = {
  blocker: 'Blocker',
  warning: 'Warning',
  headsUp: 'Heads-up',
  unassigned: 'Unassigned',
}

// Theme color names from the Vuetify theme (see plugins/vuetify.ts)
const SEVERITY_THEME: Record<Severity, string> = {
  blocker: 'error',
  warning: 'warning',
  headsUp: 'info',
  unassigned: 'primary',
}

const showAllFlags = ref(false)

const DAY_MS = 86_400_000

function shiftDate(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS)
}

function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function dayLabel(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' })
}

function formatUsd(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

function barHeight(count: number): string {
  const counts = view.value?.thisWeek.installing.days.map((d) => d.count) ?? []
  const max = Math.max(1, ...counts)
  return `${Math.round((count / max) * 36)}px`
}

function flagLink(flag: Flag) {
  return { path: `/${flag.target.page}`, query: { id: flag.target.id } }
}

const blockers = computed(() => view.value?.flags.filter((f) => f.severity === 'blocker') ?? [])
const others = computed(() => view.value?.flags.filter((f) => f.severity !== 'blocker') ?? [])
const visibleOthers = computed(() => (showAllFlags.value ? others.value : others.value.slice(0, 3)))
const shownFlags = computed(() => [...blockers.value, ...visibleOthers.value])
const requestItems = computed(() => (view.value ? prioritizeRequests(data.value?.requests ?? [], view.value.today) : []))

function dueLabel(request: Request): string {
  const today = view.value?.today ?? ''
  let when = formatDate(request.dueOn)
  if (request.dueOn === today) when = 'today'
  else if (request.dueOn === shiftDate(today, 1)) when = 'tomorrow'
  return `Due ${when} by ${formatDueTime(request.dueTime)}`
}

function markDone(id: string): void {
  updateRecord('requests', id, { status: 'done' })
}

function snoozeTillTomorrow(id: string): void {
  const today = view.value?.today ?? ''
  updateRecord('requests', id, { status: 'snoozed', snoozedUntil: shiftDate(today, 1) })
}

// Today always shows every market.
const view = computed(() => {
  const d = data.value
  if (!d) return null

  const today = d.company.demoNow.slice(0, 10)
  const yesterday = shiftDate(today, -1)
  const weekEnd = shiftDate(today, 6)

  const flagResult = computeFlags(d, today)

  const jobsToday = d.jobs.filter((j) => j.date === today && j.status !== 'done')
  const jobRows = jobsToday.map((job) => {
    const assigned = d.people.filter((p) => job.assignedPeopleIds.includes(p.id))
    return {
      job,
      personNames: assigned.length > 0 ? assigned.map((p) => p.name).join(' + ') : 'Unassigned',
      unassigned: assigned.length === 0,
      available: assigned.filter((p) => p.todayStatus === 'available' || p.todayStatus === 'booked').length,
    }
  })

  const yesterdayJobs = d.jobs.filter((j) => j.date === yesterday)
  const doneYesterday = yesterdayJobs.filter((j) => j.status === 'done')
  const partialYesterday = yesterdayJobs.filter((j) => j.status === 'partial')
  const sqftYesterday = doneYesterday.reduce((sum, j) => sum + j.sqft, 0)

  // Film is shared across all jobs, so these counts are not split by market.
  const activeWeek = d.jobs.filter((j) => j.status !== 'done' && j.date !== null && j.date >= today && j.date <= weekEnd)
  const filmRows = d.skus.map((s) => {
    const needed = activeWeek.reduce((sum, j) => sum + (j.film.find((f) => f.sku === s.sku)?.rolls ?? 0), 0)
    const left = s.onHand - needed
    let status = 'OK'
    if (left < 0) status = 'Short'
    else if (left < s.reorderPoint) status = 'Reorder'
    if (s.reorderRequested && status !== 'OK') status = 'Reorder requested'
    return { sku: s.sku, name: s.name, onHand: s.onHand, needed, status }
  })

  const callbacks = d.callbacks
    .filter((c) => c.status !== 'closed')
    .map((c) => ({ ...c, daysOpen: daysBetween(c.openedOn, today) }))

  const quotes = d.quotes
    .filter((q) => q.status === 'open' && !q.followedUp)
    .sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))

  const nextDate =
    d.jobs
      .flatMap((j) => (j.date !== null && j.date > today && j.status !== 'done' ? [j.date] : []))
      .sort()[0] ?? null

  const jobsStaffed = jobRows.filter((r) => !r.unassigned && r.available >= r.job.minPeople).length
  const callbacksOverdue = callbacks.filter((c) => c.status === 'open' && c.daysOpen > d.company.thresholds.callbackTargetDays).length
  const quotesExpiring = quotes.filter(
    (q) => daysBetween(today, q.expiresOn) <= d.company.thresholds.quoteExpiryWarningDays,
  ).length

  const weekdayIndex = new Date(`${today}T00:00:00Z`).getUTCDay()
  const monday = shiftDate(today, weekdayIndex === 0 ? 1 : 1 - weekdayIndex)
  const weekDays = Array.from({ length: 6 }, (_, i) => shiftDate(monday, i))
  const weekAgo = shiftDate(today, -6)
  const inLastWeek = (iso: string | null | undefined) => iso !== null && iso !== undefined && iso >= weekAgo && iso <= today

  const weekLeads = d.leads.filter((l) => inLastWeek(l.createdOn))
  const weekSentQuotes = d.quotes.filter((q) => inLastWeek(q.sentOn))
  const weekSoldQuotes = d.quotes.filter((q) => q.status === 'won' && inLastWeek(q.soldDate))
  const isScheduled = (client: string) => d.jobs.some((j) => j.client === client && j.date !== null)
  const weekJobs = d.jobs.filter((j) => j.date !== null && weekDays.includes(j.date))

  const thisWeek = {
    leads: { count: weekLeads.length, unassigned: weekLeads.filter((l) => l.assignedTo === null).length },
    quoted: { count: weekSentQuotes.length, usd: weekSentQuotes.reduce((sum, q) => sum + q.amountUsd, 0) },
    sold: {
      count: weekSoldQuotes.length,
      usd: weekSoldQuotes.reduce((sum, q) => sum + q.amountUsd, 0),
      unscheduled: weekSoldQuotes.filter((q) => !isScheduled(q.client)).length,
    },
    installing: {
      count: weekJobs.length,
      days: weekDays.map((date) => ({
        date,
        count: weekJobs.filter((j) => j.date === date).length,
      })),
    },
  }

  return {
    today,
    yesterday,
    thisWeek,
    flags: flagResult.flags,
    jobsChecked: flagResult.jobsToday,
    jobRows,
    nextDate,
    yesterdayJobs,
    doneYesterday,
    partialYesterday,
    sqftYesterday,
    filmRows,
    callbacks,
    quotes,
    outPeople: d.people.filter((p) => p.todayStatus === 'out_sick' || p.todayStatus === 'unavailable'),
    kpis: [
      {
        label: 'Jobs today',
        value: jobsToday.length,
        hint: `${jobsStaffed} of ${jobsToday.length} fully staffed`,
        to: '/jobs',
      },
      {
        label: 'Open callbacks',
        value: callbacks.length,
        hint: `${callbacksOverdue} past the ${d.company.thresholds.callbackTargetDays}-day target`,
        to: '/callbacks',
      },
      {
        label: 'Quotes to chase',
        value: quotes.length,
        hint: `${quotesExpiring} expiring within ${d.company.thresholds.quoteExpiryWarningDays} days`,
        to: '/quotes',
      },
    ],
  }
})
</script>

<style scoped>
.day-bars {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 56px;
  margin-top: 4px;
}

.day-bar {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  flex: 1;
  height: 100%;
}

.day-bar-fill {
  width: 100%;
  max-width: 14px;
  min-height: 2px;
  border-radius: 3px;
  background: rgb(var(--v-theme-primary));
}

.request-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.request-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.request-check {
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
  accent-color: rgb(var(--v-theme-primary));
  cursor: pointer;
}

.request-text {
  display: flex;
  flex: 1 1 220px;
  flex-direction: column;
  min-width: 0;
  cursor: pointer;
}

.flag-card {
  border-width: 1px;
}

.flag-card--blocker {
  border-width: 2px;
  border-color: rgb(var(--v-theme-error));
}

.flag-card--warning {
  border-color: rgb(var(--v-theme-warning));
}

.flag-card--headsUp {
  border-color: rgb(var(--v-theme-info));
}

.flag-card--unassigned {
  border-color: rgb(var(--v-theme-primary));
}
</style>
