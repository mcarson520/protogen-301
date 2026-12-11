<template>
  <div v-if="view">
    <h1 class="text-h5 mb-1">
      Quotes
    </h1>
    <p class="text-body-2 mb-4">
      Open quotes that haven't been followed up. Big quotes with no response for {{ view.noResponseDays }}+ days are highlighted.
    </p>

    <v-btn-toggle
      v-model="filter"
      mandatory
      density="comfortable"
      class="mb-4"
      variant="outlined"
      divided
    >
      <v-btn value="all">
        All open
      </v-btn>
      <v-btn value="aging">
        No response {{ view.noResponseDays }}+ days
      </v-btn>
    </v-btn-toggle>

    <v-alert
      v-if="view.rows.length === 0"
      type="success"
      variant="tonal"
      :title="filter === 'aging' ? 'No aging quotes — nice.' : 'No quotes to chase'"
    />

    <v-card
      v-for="row in view.rows"
      :key="row.id"
      class="mb-3"
      variant="outlined"
    >
      <v-card-item>
        <div class="d-flex align-center flex-wrap ga-2 mb-1">
          <span class="text-subtitle-1 font-weight-medium">{{ row.id }} · {{ row.client }}</span>
          <span class="num">${{ row.amountUsd.toLocaleString('en-US') }}</span>
          <v-chip
            v-if="row.aging"
            size="small"
            label
            color="#4F6266"
            variant="flat"
          >
            No response {{ row.quietDays }} days
          </v-chip>
          <v-chip
            size="small"
            label
          >
            Expires {{ formatDay(row.expiresOn) }}
          </v-chip>
        </div>
        <div class="text-body-2">
          {{ row.line }} · sent {{ formatDay(row.sentOn) }} · {{ row.marketLabel }}
        </div>
      </v-card-item>
      <v-card-actions class="flex-wrap ga-2">
        <v-text-field
          v-model="notes[row.id]"
          label="Follow-up note"
          density="compact"
          hide-details
          style="min-width: 260px; max-width: 420px"
        />
        <v-btn
          variant="tonal"
          color="primary"
          @click="markFollowedUp(row.id)"
        >
          Mark followed up
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useDemoData } from '../data/useDemoData'
import { inMarket, MARKET_LABELS } from '../composables/useMarketFilter'
import { daysBetween, formatDay } from '../utils/dates'

const { data, updateRecord } = useDemoData()
const filter = ref<'all' | 'aging'>('all')
const notes = reactive<Record<string, string>>({})

function markFollowedUp(id: string): void {
  const today = data.value?.company.demoNow.slice(0, 10) ?? null
  updateRecord('quotes', id, { followedUp: true, lastContactOn: today, followUpNote: notes[id] ?? '' })
}

const view = computed(() => {
  const d = data.value
  if (!d) return null
  const today = d.company.demoNow.slice(0, 10)
  const { quoteNoResponseDays } = d.company.thresholds
  const rows = d.quotes
    .filter((q) => q.status === 'open' && !q.followedUp && inMarket(q.market))
    .map((q) => {
      const quietDays = daysBetween(q.sentOn, today)
      return {
        ...q,
        quietDays,
        aging: quietDays >= quoteNoResponseDays,
        marketLabel: MARKET_LABELS[q.market],
      }
    })
    .filter((q) => filter.value === 'all' || q.aging)
    .sort((a, b) => a.expiresOn.localeCompare(b.expiresOn))
  return { rows, noResponseDays: quoteNoResponseDays }
})
</script>
