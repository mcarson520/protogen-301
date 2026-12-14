<template>
  <div class="job-filters">
    <v-select
      :model-value="stage"
      :items="stageItems"
      label="Stage"
      density="comfortable"
      variant="outlined"
      hide-details
      @update:model-value="(value: string) => emit('set', 'stage', value)"
    />
    <v-select
      :model-value="staff"
      :items="staffItems"
      label="Staff member"
      density="comfortable"
      variant="outlined"
      hide-details
      @update:model-value="(value: string) => emit('set', 'staff', value)"
    />
    <v-select
      :model-value="range"
      :items="RANGE_ITEMS"
      label="Date range"
      density="comfortable"
      variant="outlined"
      hide-details
      @update:model-value="(value: string) => emit('set', 'range', value)"
    />
    <v-select
      :model-value="sold"
      :items="SOLD_ITEMS"
      label="Sold date"
      density="comfortable"
      variant="outlined"
      hide-details
      @update:model-value="(value: string) => emit('set', 'sold', value)"
    />
    <v-btn-toggle
      :model-value="market"
      mandatory
      density="comfortable"
      variant="outlined"
      divided
      aria-label="Market"
      class="market-toggle"
      @update:model-value="(value: string) => emit('set', 'market', value)"
    >
      <v-btn
        v-for="(label, value) in MARKET_LABELS"
        :key="value"
        :value="value"
        :text="label"
      />
    </v-btn-toggle>
    <v-text-field
      :model-value="q"
      label="Search customer name"
      density="comfortable"
      variant="outlined"
      hide-details
      clearable
      @update:model-value="(value: string | null) => emit('set', 'q', value ?? '')"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Person } from '../data/types'
import { STAGES, STAGE_TITLE, type DateRange, type SoldRange, type Stage } from '../data/pipeline'
import { MARKET_LABELS, type MarketChoice } from '../composables/useMarketFilter'

const props = defineProps<{
  stage: Stage | 'all'
  staff: string
  market: MarketChoice
  range: DateRange
  sold: SoldRange
  q: string
  people: Person[]
}>()

const emit = defineEmits<{
  set: [key: 'stage' | 'staff' | 'market' | 'range' | 'sold' | 'q', value: string]
}>()

const RANGE_ITEMS = [
  { title: 'Any date', value: 'all' },
  { title: 'This week (Mon–Sat)', value: 'week' },
  { title: 'Next 30 days', value: 'next30' },
  { title: 'Earlier', value: 'earlier' },
]

const SOLD_ITEMS = [
  { title: 'Any sold date', value: 'any' },
  { title: 'Sold in last 7 days', value: 'last7' },
]

const stageItems = computed(() => [
  { title: 'All stages', value: 'all' },
  ...STAGES.map((stage) => ({ title: STAGE_TITLE[stage], value: stage })),
])

const staffItems = computed(() => [
  { title: 'Everyone', value: 'all' },
  ...props.people.map((p) => ({
    title: p.employment === 'on_call' ? `${p.name} (on call)` : p.name,
    value: p.id,
  })),
])
</script>

<style scoped>
.job-filters {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  align-items: center;
}

.market-toggle {
  min-height: 44px;
}
</style>
