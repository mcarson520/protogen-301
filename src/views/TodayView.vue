<template>
  <div v-if="view">
    <section
      aria-labelledby="act-now"
      class="act-now mb-8"
    >
      <h2
        id="act-now"
        class="text-h6 font-weight-regular mb-3"
      >
        Top priorities
      </h2>
      <div class="act-now__panel">
        <v-row no-gutters>
          <v-col
            cols="12"
            md="6"
            order="2"
            class="ps-md-2"
          >
            <v-sheet
              rounded="lg"
              class="pa-4 h-100"
            >
              <h3 class="text-subtitle-1 font-weight-bold mb-2">
                Blockers · <span class="num">{{ openBlockerCount }}</span>
              </h3>
              <p
                v-if="blockerRows.length === 0"
                class="text-body-2"
              >
                All clear for today. Blockers show up here when a job needs an installer, site access confirmed, or a weather call.
              </p>
              <transition-group
                v-else
                tag="ul"
                name="act-move"
                class="act-list"
              >
                <li
                  v-for="row in blockerRows"
                  :key="row.flag.id"
                  class="act-row act-row--blocker"
                  :class="{ 'act-row--checked': checkedBlockers.includes(row.flag.id) }"
                >
                  <v-checkbox-btn
                    class="act-row__check"
                    :model-value="checkedBlockers.includes(row.flag.id)"
                    :aria-label="`Mark ${row.title} as handled`"
                    @update:model-value="toggleBlocker(row.flag.id)"
                  />
                  <div class="act-row__text">
                    <div class="font-weight-medium">
                      {{ row.title }}
                    </div>
                    <div class="text-body-2 text-medium-emphasis">
                      {{ row.detail }}
                    </div>
                  </div>
                  <v-btn
                    :to="flagLink(row.flag)"
                    class="act-row__action"
                    variant="text"
                    color="primary"
                  >
                    {{ row.flag.action }}
                  </v-btn>
                </li>
              </transition-group>
            </v-sheet>
          </v-col>

          <v-col
            cols="12"
            md="6"
            order="1"
            class="pb-4 pb-md-0 pe-md-2"
          >
            <v-sheet
              rounded="lg"
              class="pa-4 h-100"
            >
              <h3 class="text-subtitle-1 font-weight-bold mb-2">
                Who needs what · <span class="num">{{ askRows.length }}</span>
              </h3>
              <p
                v-if="askRows.length === 0"
                class="text-body-2"
              >
                Nothing is waiting on you. Requests from your team show up here with a due time.
              </p>
              <ul
                v-else
                class="act-list"
              >
                <li
                  v-for="ask in askRows"
                  :key="ask.id"
                  class="act-row act-row--ask"
                >
                  <div class="act-row__main">
                    <v-avatar
                      :color="ask.from === 'owner' ? 'primary' : 'secondary'"
                      size="40"
                      class="act-row__avatar"
                      :aria-label="ask.fromName"
                    >
                      <span class="text-body-2 font-weight-bold">{{ initials(ask.fromName) }}</span>
                    </v-avatar>
                    <div class="act-row__text">
                      <div class="font-weight-medium">
                        {{ ask.title }}
                      </div>
                      <div class="text-body-2 text-medium-emphasis">
                        {{ ask.fromName }}, {{ ask.fromRole }} · {{ formatDueTime(ask.dueTime) }}
                      </div>
                    </div>
                    <v-btn
                      variant="text"
                      color="primary"
                      class="act-row__action"
                      :aria-expanded="openAsks.includes(ask.id)"
                      @click="toggleAsk(ask.id)"
                    >
                      See details
                    </v-btn>
                  </div>
                  <div
                    v-if="openAsks.includes(ask.id)"
                    class="act-row__details text-body-2"
                  >
                    <p class="mb-0">
                      {{ ask.detail }}
                    </p>
                  </div>
                </li>
              </ul>
            </v-sheet>
          </v-col>
        </v-row>
      </div>
    </section>

    <section
      aria-labelledby="todays-jobs"
      class="mb-8"
    >
      <h2
        id="todays-jobs"
        class="text-h6 mb-3"
      >
        Today's jobs
      </h2>
      <v-alert
        v-if="view.jobRows.length === 0"
        variant="tonal"
        title="No installs scheduled today"
        :text="view.nextDate ? `Today's installs list here. Next install is ${formatDate(view.nextDate)}. See Schedule for the full week.` : 'Today\'s installs list here once they are booked. See Schedule for the week ahead.'"
      />
      <v-table
        v-else
        density="compact"
        class="stack-on-phone"
      >
        <thead>
          <tr>
            <th>Job</th>
            <th>Installers</th>
            <th>Available</th>
            <th>Status</th>
            <th>Contact</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in view.jobRows"
            :key="row.job.id"
          >
            <td data-label="Job">
              <span class="font-weight-medium">{{ row.job.id }}</span> {{ row.job.client }}
              <span class="text-body-2"> · {{ row.job.start }}</span>
            </td>
            <td data-label="Installers">
              <v-chip
                v-if="row.unassigned"
                size="small"
                label
                color="warning"
                variant="tonal"
              >
                Unassigned
              </v-chip>
              <div
                v-else
                class="d-flex flex-wrap ga-1"
              >
                <v-chip
                  v-for="name in row.installerNames"
                  :key="name"
                  size="small"
                >
                  {{ name }}
                </v-chip>
              </div>
            </td>
            <td
              class="num"
              data-label="Available"
            >
              {{ row.available }} of {{ row.job.minPeople }} needed
              <v-chip
                v-if="row.short"
                size="small"
                label
                color="error"
                variant="tonal"
                class="ml-1"
              >
                Short-staffed
              </v-chip>
            </td>
            <td data-label="Status">
              <v-chip
                size="small"
                label
                :color="row.job.siteAccessConfirmed === true ? 'success' : 'warning'"
                variant="tonal"
              >
                {{ row.job.siteAccessConfirmed === true ? 'Confirmed' : 'Not confirmed' }}
              </v-chip>
            </td>
            <td data-label="Contact">
              <a :href="`tel:${row.job.clientPhone}`">{{ row.job.clientPhone }}</a>
            </td>
          </tr>
        </tbody>
      </v-table>
      <v-card
        v-if="view.outPeople.length"
        class="mt-3 pa-4 d-flex align-center ga-2"
      >
        <v-icon
          icon="mdi-account-off"
          color="warning"
        />
        <span>Out today: {{ view.outPeople.map((p) => p.name).join(', ') }}</span>
      </v-card>
    </section>

    <section aria-labelledby="this-week">
      <h2
        id="this-week"
        class="text-h6 mb-3"
      >
        This week
      </h2>

      <div class="kpi-strip mb-8">
        <v-card
          :to="{ path: '/jobs', query: { stage: 'lead' } }"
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
          :to="{ path: '/jobs', query: { stage: 'quote' } }"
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
          :to="{ path: '/jobs', query: { sold: 'last7' } }"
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
    </section>

    <section
      aria-labelledby="film-tomorrow"
      class="mb-8"
    >
      <h2
        id="film-tomorrow"
        class="text-h6 mb-3"
      >
        Film to pull for tomorrow
      </h2>
      <v-alert
        v-if="view.tomorrowFilm.length === 0"
        variant="tonal"
        title="No film to pull for tomorrow"
        text="Each install's film list shows here the day before. With no installs tomorrow, there's nothing to pull. Film stock is on the Film inventory tab."
      />
      <v-table
        v-else
        density="compact"
        class="stack-on-phone"
      >
        <thead>
          <tr>
            <th>Film</th>
            <th>Box</th>
            <th class="text-end">
              Need
            </th>
            <th class="text-end">
              On hand
            </th>
            <th>Jobs</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in view.tomorrowFilm"
            :key="row.sku"
          >
            <td data-label="Film">
              {{ row.name }}
            </td>
            <td data-label="Box">
              {{ row.box }}
            </td>
            <td
              class="num text-end"
              data-label="Need"
            >
              {{ row.needed }}
            </td>
            <td
              class="num text-end"
              data-label="On hand"
            >
              {{ row.onHand }}
            </td>
            <td data-label="Jobs">
              {{ row.jobs.join(', ') }}
            </td>
            <td data-label="Status">
              {{ row.short ? 'Short' : 'OK' }}
            </td>
          </tr>
        </tbody>
      </v-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDemoData } from '../data/useDemoData'
import { formatDueTime, isVisibleRequest, prioritizeRequests } from '../data/requests'
import { computeFlags, type Flag } from '../flags/flags'

const { data, checkedBlockers, completedBlockers, setBlockerChecked } = useDemoData()

const DAY_MS = 86_400_000

function shiftDate(iso: string, days: number): string {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10)
}

// Converts a 24-hour "13:00" job start into "1:00 PM"
function formatClock(time: string | null): string {
  if (!time) return 'Time TBD'
  const [hour, minute] = time.split(':').map(Number)
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 === 0 ? 12 : hour % 12
  return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`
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
  return flag.target.page === 'jobs' ? `/jobs/${flag.target.id}` : { path: '/inventory', query: { id: flag.target.id } }
}

const blockerRows = computed(() => {
  const jobs = data.value?.jobs ?? []
  const live = (view.value?.flags ?? []).filter((flag) => flag.severity === 'blocker')
  const liveIds = new Set(live.map((flag) => flag.id))
  // Blockers cleared through a flow stay listed as checked until unchecked.
  const done = completedBlockers.value.filter((flag) => !liveIds.has(flag.id))
  const rows = [...live, ...done].map((flag) => {
    const job = flag.target.page === 'jobs' ? jobs.find((j) => j.id === flag.target.id) : undefined
    if (!job) return { flag, title: flag.title, detail: flag.detail }
    return { flag, title: job.client, detail: `${formatClock(job.start)} · ${flag.title}` }
  })
  // Checked items sink to the bottom; the sort is stable, so the rest keep their order.
  return rows.sort((a, b) => Number(isChecked(a.flag.id)) - Number(isChecked(b.flag.id)))
})

function isChecked(id: string): boolean {
  return checkedBlockers.value.includes(id)
}

const openBlockerCount = computed(() => blockerRows.value.filter((row) => !isChecked(row.flag.id)).length)

// Only asks due today or tomorrow, soonest first
const askRows = computed(() => {
  if (!view.value) return []
  const today = view.value.today
  const tomorrow = shiftDate(today, 1)
  return prioritizeRequests(data.value?.requests ?? [], today).filter(
    (r) => isVisibleRequest(r, today) && r.dueOn <= tomorrow,
  )
})

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

// Expanded asks are for this visit only.
const openAsks = ref<string[]>([])

function toggleBlocker(id: string): void {
  setBlockerChecked(id, !checkedBlockers.value.includes(id))
}

function toggleAsk(id: string): void {
  openAsks.value = openAsks.value.includes(id)
    ? openAsks.value.filter((x) => x !== id)
    : [...openAsks.value, id]
}

// Today always shows every market.
const view = computed(() => {
  const d = data.value
  if (!d) return null

  const today = d.company.demoNow.slice(0, 10)

  const flagResult = computeFlags(d, today)

  const jobsToday = d.jobs.filter((j) => j.date === today && j.status !== 'done')
  const jobRows = jobsToday.map((job) => {
    const assigned = d.people.filter((p) => job.assignedPeopleIds.includes(p.id))
    return {
      job,
      installerNames: assigned.map((p) => p.name),
      unassigned: assigned.length === 0,
      available: assigned.filter((p) => p.todayStatus === 'available' || p.todayStatus === 'booked').length,
      short: assigned.some((p) => p.todayStatus === 'out_sick' || p.todayStatus === 'unavailable') ||
        assigned.filter((p) => p.todayStatus === 'available' || p.todayStatus === 'booked').length < job.minPeople,
    }
  })

  // Film is shared across all jobs, so these counts are not split by market.
  const tomorrow = shiftDate(today, 1)
  const tomorrowJobs = d.jobs.filter((j) => j.status !== 'done' && j.date === tomorrow)
  const tomorrowFilm = d.skus.flatMap((s) => {
    const users = tomorrowJobs.filter((j) => (j.film.find((f) => f.sku === s.sku)?.rolls ?? 0) > 0)
    const needed = users.reduce((sum, j) => sum + (j.film.find((f) => f.sku === s.sku)?.rolls ?? 0), 0)
    if (needed === 0) return []
    return [{ sku: s.sku, name: s.name, box: s.box, onHand: s.onHand, needed, short: s.onHand < needed, jobs: users.map((j) => j.client) }]
  })
  const nextDate =
    d.jobs
      .flatMap((j) => (j.date !== null && j.date > today && j.status !== 'done' ? [j.date] : []))
      .sort()[0] ?? null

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
    thisWeek,
    flags: flagResult.flags,
      jobRows,
    nextDate,
    outPeople: d.people.filter((p) => p.todayStatus === 'out_sick' || p.todayStatus === 'unavailable'),
    tomorrowFilm,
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

.act-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.act-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  min-height: 44px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.act-row__avatar {
  flex: 0 0 auto;
}

.act-row__text {
  flex: 1 1 200px;
  min-width: 0;
}

.act-row__action {
  flex: 0 1 auto;
  height: auto;
  min-height: 44px;
  max-width: 100%;
  margin-left: auto;
  white-space: normal;
  text-align: right;
  letter-spacing: normal;
  text-transform: none;
}

.act-row__action :deep(.v-btn__content) {
  white-space: normal;
  text-align: right;
}

.act-row--checked {
  opacity: 0.55;
}

.act-row--checked .act-row__text {
  text-decoration: line-through;
}

.act-move-move {
  transition: transform 0.25s ease;
}

/* Phones: action link sits under the text. Desktop: action on the right. */
.act-row--blocker {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 12px;
  align-items: center;
}

.act-row--blocker .act-row__check {
  grid-column: 1;
  grid-row: 1 / span 2;
}

.act-row--blocker .act-row__text {
  grid-column: 2;
  grid-row: 1;
}

.act-row--blocker .act-row__action {
  grid-column: 2;
  grid-row: 2;
  justify-self: start;
  width: auto;
  margin-left: 0;
  padding-left: 0;
}

@media (min-width: 600px) {
  .act-row--blocker {
    grid-template-columns: auto minmax(0, 1fr) fit-content(50%);
  }

  .act-row--blocker .act-row__check {
    grid-column: 1;
    grid-row: 1;
  }

  .act-row--blocker .act-row__action {
    grid-column: 3;
    grid-row: 1;
    justify-self: end;
    padding-left: 16px;
  }
}

.act-row--ask {
  display: block;
}

.act-row__main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  min-height: 44px;
}

.act-row--ask .act-row__text {
  flex: 1 1 0;
}

.act-row__details {
  padding: 4px 0 8px 52px;
}

@media (max-width: 599px) {
  /* Ask rows: "See details" drops under the text, lined up with it. */
  .act-row--ask .act-row__action {
    flex: 0 0 auto;
    flex-basis: calc(100% - 52px);
    margin-left: 52px;
    margin-right: auto;
    justify-content: flex-start;
    text-align: left;
    padding-inline: 0;
  }

  .act-row--ask .act-row__action :deep(.v-btn__content) {
    justify-content: flex-start;
    text-align: left;
  }

  .act-row__check {
    --v-selection-control-size: 44px;
    width: 44px;
    height: 44px;
    margin: -2px 0;
  }

  .day-bars {
    gap: 4px;
  }

  .day-bar {
    min-width: 0;
  }

  .day-bar .text-caption {
    font-size: 0.625rem !important;
    white-space: nowrap;
  }

  .act-row--blocker .act-row__action {
    width: 100%;
    margin-left: 0;
    justify-content: flex-start;
  }

  .act-row--blocker .act-row__action :deep(.v-btn__content) {
    text-align: left;
  }
}
</style>
