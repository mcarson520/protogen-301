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
      label="Installer"
      density="comfortable"
      variant="outlined"
      hide-details
      @update:model-value="(value: string) => emit('set', 'staff', value)"
    />
    <v-select
      :model-value="accountManager"
      :items="accountManagerItems"
      label="Account manager"
      density="comfortable"
      variant="outlined"
      hide-details
      @update:model-value="(value: string) => emit('set', 'accountManager', value)"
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
    <v-text-field
      :model-value="q"
      label="Search customer name"
      prepend-inner-icon="mdi-magnify"
      density="comfortable"
      variant="outlined"
      hide-details
      clearable
      @update:model-value="(value: string | null) => emit('set', 'q', value ?? '')"
    />
    <div
      v-if="active"
      class="reset-row"
    >
      <v-btn
        variant="text"
        min-height="44"
        @click="emit('reset')"
      >
        Reset filters
      </v-btn>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Person, Salesperson } from '../data/types'
import { STAGES, STAGE_TITLE, type DateRange, type SoldRange, type Stage } from '../data/pipeline'

const props = defineProps<{
  stage: Stage | 'all'
  staff: string
  accountManager: string
  range: DateRange
  sold: SoldRange
  q: string
  people: Person[]
  salespeople: Salesperson[]
  active: boolean
}>()

const emit = defineEmits<{
  set: [key: 'stage' | 'staff' | 'accountManager' | 'range' | 'sold' | 'q', value: string]
  reset: []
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

const accountManagerItems = computed(() => [
  { title: 'Everyone', value: 'all' },
  ...props.salespeople.map((s) => ({ title: s.name, value: s.id })),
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

.reset-row {
  grid-column: 1 / -1;
  display: flex;
  justify-content: flex-end;
}
</style>
