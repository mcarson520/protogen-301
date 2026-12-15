<template>
  <div v-if="data">
    <v-btn
      variant="text"
      min-height="44"
      class="mb-2 px-0"
      :to="fromToday ? '/' : '/jobs'"
      prepend-icon="mdi-arrow-left"
    >
      {{ fromToday ? 'Back to Today' : 'Back to all jobs' }}
    </v-btn>

    <v-card
      v-if="!item"
      class="pa-6 text-center"
      rounded="xl"
    >
      <h1 class="text-h6 mb-1">
        We couldn't find that job
      </h1>
      <p class="text-body-2 text-medium-emphasis mb-4">
        It may have been removed, or the link is out of date.
      </p>
      <v-btn
        variant="outlined"
        min-height="44"
        to="/jobs"
      >
        See all jobs
      </v-btn>
    </v-card>

    <template v-else>
      <div class="d-flex flex-wrap align-center ga-3 mb-4">
        <div class="flex-grow-1">
          <h1 class="text-h5">
            {{ item.client }}
          </h1>
          <div class="text-body-2 text-medium-emphasis">
            {{ item.key }} · {{ MARKET_LABELS[item.market] }}
          </div>
        </div>
        <v-chip
          label
          :color="STAGE_COLOR[item.stage]"
        >
          {{ STAGE_TITLE[item.stage] }}
        </v-chip>
        <v-chip
          v-if="item.openCallbacks > 0"
          label
          variant="tonal"
          color="warning"
        >
          Callback open
        </v-chip>
      </div>

      <v-card
        class="pa-4 mb-4"
        rounded="xl"
      >
        <h2 class="text-h6 mb-2">
          Details
        </h2>
        <dl class="detail-list">
          <dt>Value</dt>
          <dd>{{ item.kind === 'lead' ? 'Not priced yet' : money(item.valueUsd) }}</dd>
          <dt>Date and time</dt>
          <dd
            v-if="item.job && item.job.status !== 'done'"
            class="schedule-inputs"
          >
            <v-text-field
              :model-value="item.job.date"
              type="date"
              aria-label="Job date"
              density="compact"
              variant="outlined"
              hide-details
              @update:model-value="(value: string) => moveJob({ date: value })"
            />
            <v-text-field
              :model-value="item.job.start"
              type="time"
              aria-label="Job start time"
              density="compact"
              variant="outlined"
              hide-details
              @update:model-value="(value: string) => moveJob({ start: value })"
            />
          </dd>
          <dd v-else>
            {{ dateText }}
          </dd>
          <template v-if="item.job">
            <dt>Site access</dt>
            <dd class="site-access">
              <v-chip
                size="small"
                label
                variant="tonal"
                :color="item.job.siteAccessConfirmed === true ? 'success' : 'warning'"
                :prepend-icon="item.job.siteAccessConfirmed === true ? 'mdi-check-circle' : undefined"
              >
                {{ item.job.siteAccessConfirmed === true ? 'Confirmed' : 'Not confirmed' }}
              </v-chip>
              <span
                v-if="item.job.accessNote"
                class="text-medium-emphasis"
              >
                · {{ item.job.accessNote }}
              </span>
              <v-btn
                v-if="item.job.siteAccessConfirmed !== true"
                color="primary"
                variant="tonal"
                size="small"
                min-height="36"
                @click="markSiteConfirmed"
              >
                Mark site confirmed
              </v-btn>
            </dd>
            <dt>Notes</dt>
            <dd>{{ item.job.notes || 'None' }}</dd>
          </template>
          <template v-if="item.lead">
            <dt>Source</dt>
            <dd>{{ item.lead.source }}</dd>
            <dt>Owner</dt>
            <dd>{{ item.owner ?? 'Not assigned' }}</dd>
          </template>
        </dl>
      </v-card>

      <v-card
        v-if="item.job"
        class="pa-4 mb-4"
        rounded="xl"
      >
        <h2 class="text-h6 mb-2">
          Installers
        </h2>
        <StaffingProgress
          v-if="item.job.minPeople"
          class="mb-3"
          :available="availableInstallers"
          :needed="item.job.minPeople"
        />
        <v-chip
          v-if="item.job.minPeople && availableInstallers >= item.job.minPeople"
          class="mb-3"
          size="small"
          label
          variant="tonal"
          color="success"
          prepend-icon="mdi-check-circle"
        >
          Fully staffed
        </v-chip>
        <v-select
          :model-value="item.job.assignedPeopleIds"
          :items="peopleItems"
          label="Installers"
          multiple
          chips
          density="comfortable"
          variant="outlined"
          hide-details
          @update:model-value="(value: string[]) => assign(value)"
        />
      </v-card>
      <v-card
        v-else-if="item.lead"
        class="pa-4 mb-4"
        rounded="xl"
      >
        <h2 class="text-h6 mb-1">
          Salesperson
        </h2>
        <p class="text-body-2 text-medium-emphasis mb-3">
          Leads belong to a salesperson. Installers are assigned once the lead is booked as a job.
        </p>
        <v-select
          :model-value="item.lead.assignedTo"
          :items="salespersonItems"
          label="Salesperson"
          variant="outlined"
          hide-details
          clearable
          @update:model-value="(value: string | null) => assignLead(value)"
        />
      </v-card>
      <v-card
        v-else
        class="pa-4 mb-4"
        rounded="xl"
      >
        <h2 class="text-h6 mb-1">
          Assign
        </h2>
        <p class="text-body-2 text-medium-emphasis">
          This is a quote. Installers are assigned once it's sold and booked for a date.
        </p>
      </v-card>

      <v-card
        v-if="item.quote"
        class="pa-4 mb-4"
        rounded="xl"
      >
        <h2 class="text-h6 mb-2">
          Quote
        </h2>
        <dl class="detail-list">
          <dt>Status</dt>
          <dd>{{ QUOTE_STATUS[item.quote.status] }}</dd>
          <dt>Amount</dt>
          <dd>{{ money(item.quote.amountUsd) }}</dd>
          <dt>Sent</dt>
          <dd>{{ formatDay(item.quote.sentOn) }}</dd>
          <template v-if="item.quote.status === 'open'">
            <dt>Expires</dt>
            <dd>{{ formatDay(item.quote.expiresOn) }}</dd>
          </template>
          <template v-if="item.quote.soldDate">
            <dt>Sold</dt>
            <dd>{{ formatDay(item.quote.soldDate) }}</dd>
          </template>
          <dt>Last contact</dt>
          <dd>{{ item.quote.lastContactOn ? formatDay(item.quote.lastContactOn) : 'None logged' }}</dd>
        </dl>
        <div
          v-if="item.quote.status === 'open'"
          class="mt-4"
        >
          <v-btn
            color="primary"
            min-height="44"
            @click="markFollowedUp"
          >
            Mark followed up today
          </v-btn>
        </div>
      </v-card>

      <v-card
        class="pa-4 mb-4"
        rounded="xl"
      >
        <h2 class="text-h6 mb-2">
          Callbacks
        </h2>
        <p
          v-if="item.callbacks.length === 0"
          class="text-body-2 text-medium-emphasis"
        >
          No callbacks on this job.
        </p>
        <div
          v-for="cb in item.callbacks"
          :key="cb.id"
          class="callback-row"
        >
          <div class="font-weight-medium">
            {{ ISSUE_LABEL[cb.issueType] }} · {{ CALLBACK_STATUS[cb.status] }}
          </div>
          <div class="text-body-2">
            {{ cb.issue }}
          </div>
          <div class="text-caption text-medium-emphasis">
            Opened {{ formatDay(cb.openedOn) }}
            <span v-if="cb.scheduledFor"> · Scheduled {{ formatDay(cb.scheduledFor) }}</span>
          </div>
        </div>
      </v-card>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useDemoData } from '../data/useDemoData'
import { buildPipeline, STAGE_TITLE, type Stage } from '../data/pipeline'
import type { IssueType } from '../data/types'
import { MARKET_LABELS } from '../composables/useMarketFilter'
import { formatDay } from '../utils/dates'
import StaffingProgress from '../components/StaffingProgress.vue'

const { data, updateRecord, completeJobFlow } = useDemoData()
const route = useRoute()

const STAGE_COLOR: Record<Stage, string | undefined> = {
  lead: 'info',
  quote: 'primary',
  sold: 'secondary',
  scheduled: 'success',
  done: undefined,
  callback: 'warning',
}
const QUOTE_STATUS = { open: 'Open', won: 'Won', lost: 'Lost' } as const
const CALLBACK_STATUS = { open: 'Open', scheduled: 'Scheduled', closed: 'Closed' } as const
const ISSUE_LABEL: Record<IssueType, string> = {
  bubbles: 'Bubbles',
  edge_lift: 'Edge lift',
  haze_curing: 'Haze during curing',
  contamination: 'Contamination',
  peeling: 'Peeling',
  scratch: 'Scratch',
}

const moneyFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
const money = (value: number) => moneyFormat.format(value)

const today = computed(() => data.value?.company.demoNow.slice(0, 10) ?? '')
const key = computed(() => String(route.params.key))
const fromToday = computed(() => route.query.from === 'today')
const item = computed(() => {
  if (!data.value) return null
  return buildPipeline(data.value, today.value).find((row) => row.key === key.value) ?? null
})

const peopleItems = computed(() => data.value?.people.map((p) => ({ title: p.name, value: p.id })) ?? [])
const availableInstallers = computed(() => {
  const job = item.value?.job
  if (!job || !data.value) return 0
  return job.assignedPeopleIds.filter((id) => {
    const status = data.value?.people.find((p) => p.id === id)?.todayStatus
    return status === 'available' || status === 'booked'
  }).length
})

const dateText = computed(() => {
  const row = item.value
  if (!row) return ''
  if (row.date) return row.start ? `${formatDay(row.date)} · ${row.start}` : formatDay(row.date)
  if (row.stage === 'sold') return 'Sold, not scheduled yet'
  return 'No date yet'
})

function assign(assignedPeopleIds: string[]): void {
  if (item.value?.job) completeJobFlow(item.value.job.id, { assignedPeopleIds }, today.value)
}

function markSiteConfirmed(): void {
  if (item.value?.job) completeJobFlow(item.value.job.id, { siteAccessConfirmed: true }, today.value)
}

// Moving the start time keeps the job's length by shifting the end time by the same amount.
function moveJob(change: { date?: string; start?: string }): void {
  const job = item.value?.job
  if (!job || (!change.date && !change.start)) return
  const patch: Record<string, unknown> = { ...change }
  if (change.start && job.start && job.end) {
    const length = toMinutes(job.end) - toMinutes(job.start)
    patch.end = toClock(toMinutes(change.start) + length)
  }
  completeJobFlow(job.id, patch, today.value)
}

function toMinutes(time: string): number {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

function toClock(minutes: number): string {
  const h = Math.floor(minutes / 60) % 24
  return `${String(h).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

const salespersonItems = computed(() => (data.value?.salespeople ?? []).map((s) => ({ title: s.name, value: s.id })))

function assignLead(assignedTo: string | null): void {
  if (item.value?.lead) updateRecord('leads', item.value.lead.id, { assignedTo })
}

function markFollowedUp(): void {
  if (item.value?.quote) updateRecord('quotes', item.value.quote.id, { followedUp: true, lastContactOn: today.value })
}
</script>

<style scoped>
.detail-list {
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 8px 24px;
}

.detail-list dt {
  color: rgb(var(--v-theme-secondary));
}

.detail-list dd {
  margin: 0;
}

.callback-row + .callback-row {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
}

.schedule-inputs,
.site-access {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.schedule-inputs > * {
  width: 170px;
}
</style>
