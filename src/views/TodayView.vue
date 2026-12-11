<template>
  <div v-if="view">
    <h1 class="text-h5 mb-3">
      Today · {{ formatDate(view.today) }}
    </h1>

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
      <v-alert
        v-if="view.flags.length === 0"
        type="success"
        variant="tonal"
        title="All clear for today"
        text="Nothing needs a decision before crews roll out."
      />
      <v-card
        v-for="flag in view.flags"
        :key="flag.id"
        class="mb-4 lift"
        :style="{ borderInlineStart: `6px solid ${SEVERITY_COLOR[flag.severity]}` }"
      >
        <v-card-item>
          <div class="d-flex align-center flex-wrap ga-2 mb-1">
            <v-chip
              :color="SEVERITY_COLOR[flag.severity]"
              variant="flat"
              size="small"
              label
            >
              {{ SEVERITY_LABEL[flag.severity] }}
            </v-chip>
            <span class="text-subtitle-1 font-weight-medium">{{ flag.title }}</span>
          </div>
          <p>{{ flag.detail }}</p>
          <p class="font-weight-medium">
            Do this: {{ flag.action }}
          </p>
        </v-card-item>
        <v-card-actions>
          <v-btn
            variant="tonal"
            :to="flagLink(flag)"
          >
            Open
          </v-btn>
        </v-card-actions>
      </v-card>
    </section>

    <section aria-labelledby="for-review">
      <h2
        id="for-review"
        class="text-h6 mb-3"
      >
        For review
      </h2>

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
            No jobs were scheduled yesterday for this market.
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
                <th>Crew</th>
                <th>Installers</th>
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
                    :color="SEVERITY_COLOR.blocker"
                    variant="flat"
                  >
                    Unassigned
                  </v-chip>
                  <span v-else>{{ row.crewName }}</span>
                </td>
                <td class="num">
                  {{ row.available }} of {{ row.job.minCrew }} needed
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
import { computed } from 'vue'
import { useDemoData } from '../data/useDemoData'
import { inMarket } from '../composables/useMarketFilter'
import { computeFlags, type Flag, type Severity } from '../flags/flags'

const { data } = useDemoData()

const SEVERITY_LABEL: Record<Severity, string> = {
  blocker: 'Blocker',
  warning: 'Warning',
  headsUp: 'Heads-up',
}

const SEVERITY_COLOR: Record<Severity, string> = {
  blocker: '#B3261E',
  warning: '#8A4B00',
  headsUp: '#4F6266',
}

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

function flagLink(flag: Flag) {
  return { path: `/${flag.target.page}`, query: { id: flag.target.id } }
}

// Reads the market filter through inMarket, so this recomputes when the filter changes.
const view = computed(() => {
  const d = data.value
  if (!d) return null

  const today = d.company.demoNow.slice(0, 10)
  const yesterday = shiftDate(today, -1)
  const weekEnd = shiftDate(today, 6)

  const flags = computeFlags(d, today).flags.filter((f) => inMarket(f.market))

  const jobsToday = d.jobs.filter((j) => j.date === today && j.status !== 'done' && inMarket(j.market))
  const jobRows = jobsToday.map((job) => {
    const crew = d.crews.find((c) => c.id === job.crewId)
    const available = d.people.filter((p) => p.crewId === job.crewId && p.status === 'available').length
    return {
      job,
      crewName: crew?.name ?? 'Unassigned',
      unassigned: job.crewId === null,
      available,
    }
  })

  const yesterdayJobs = d.jobs.filter((j) => j.date === yesterday && inMarket(j.market))
  const doneYesterday = yesterdayJobs.filter((j) => j.status === 'done')
  const partialYesterday = yesterdayJobs.filter((j) => j.status === 'partial')
  const sqftYesterday = doneYesterday.reduce((sum, j) => sum + j.sqft, 0)

  // Film is shared across markets, so these counts are not filtered.
  const activeWeek = d.jobs.filter((j) => j.status !== 'done' && j.date >= today && j.date <= weekEnd)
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
    .filter((q) => q.status === 'open' && !q.followedUp && inMarket(q.market))
    .sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))

  const nextDate =
    d.jobs
      .filter((j) => j.date > today && j.status !== 'done' && inMarket(j.market))
      .map((j) => j.date)
      .sort()[0] ?? null

  const jobsStaffed = jobRows.filter((r) => !r.unassigned && r.available >= r.job.minCrew).length
  const callbacksOverdue = callbacks.filter((c) => c.status === 'open' && c.daysOpen > d.company.thresholds.callbackTargetDays).length
  const quotesExpiring = quotes.filter(
    (q) => daysBetween(today, q.expiresOn) <= d.company.thresholds.quoteExpiryWarningDays,
  ).length

  return {
    today,
    yesterday,
    flags,
    jobRows,
    nextDate,
    yesterdayJobs,
    doneYesterday,
    partialYesterday,
    sqftYesterday,
    filmRows,
    callbacks,
    quotes,
    outPeople: d.people.filter((p) => p.status === 'out'),
    kpis: [
      {
        label: 'Jobs today',
        value: jobsToday.length,
        hint: `${jobsStaffed} of ${jobsToday.length} fully staffed`,
        to: '/schedule',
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
