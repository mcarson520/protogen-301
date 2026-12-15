<template>
  <div v-if="view">
    <h1 class="text-h5 mb-1">
      Film inventory
    </h1>
    <p class="text-body-2 mb-4">
      On hand vs. rolls needed by jobs in the next 7 days. Film is shared across markets.
    </p>

    <div class="toggle-scroll mb-4">
      <v-btn-toggle
        v-model="filter"
        mandatory
        density="comfortable"
        variant="outlined"
        divided
      >
        <v-btn value="all">
          All
        </v-btn>
        <v-btn value="short">
          Short or below reorder
        </v-btn>
      </v-btn-toggle>
    </div>

    <v-alert
      v-if="view.rows.length === 0"
      type="success"
      variant="tonal"
      title="Nothing to reorder"
      text="Every roll is above its reorder point for this week."
    />

    <v-card
      v-for="row in view.rows"
      :id="row.sku"
      :key="row.sku"
      class="mb-3"
      variant="outlined"
    >
      <v-card-item>
        <div class="d-flex align-center flex-wrap ga-2 mb-1">
          <span class="text-subtitle-1 font-weight-medium">{{ row.name }}</span>
          <span class="text-body-2">{{ row.sku }}</span>
          <v-chip
            size="small"
            label
            :color="row.color"
            variant="flat"
          >
            {{ row.status }}
          </v-chip>
        </div>
        <div class="text-body-2 num">
          On hand {{ row.onHand }} · needed this week {{ row.needed }} · left {{ row.left }} · reorder at {{ row.reorderPoint }}
        </div>
      </v-card-item>
      <v-card-actions>
        <v-btn
          v-if="!row.reorderRequested"
          variant="tonal"
          color="primary"
          @click="setReorder(row.sku, true)"
        >
          Mark reorder requested
        </v-btn>
        <v-btn
          v-else
          variant="text"
          @click="setReorder(row.sku, false)"
        >
          Clear reorder request
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDemoData } from '../data/useDemoData'
import { shiftDate } from '../utils/dates'

const { data, updateRecord } = useDemoData()
const filter = ref<'all' | 'short'>('all')

function setReorder(sku: string, requested: boolean): void {
  updateRecord('skus', sku, { reorderRequested: requested })
}

const view = computed(() => {
  const d = data.value
  if (!d) return null
  const today = d.company.demoNow.slice(0, 10)
  const weekEnd = shiftDate(today, 6)
  const activeWeek = d.jobs.filter((j) => j.status !== 'done' && j.date !== null && j.date >= today && j.date <= weekEnd)

  const all = d.skus.map((s) => {
    const needed = activeWeek.reduce((sum, j) => sum + (j.film.find((f) => f.sku === s.sku)?.rolls ?? 0), 0)
    const left = s.onHand - needed
    const short = left < 0
    const belowReorder = !short && left < s.reorderPoint
    const status = s.reorderRequested ? 'Reorder requested' : short ? 'Short' : belowReorder ? 'Below reorder' : 'OK'
    const color = short && !s.reorderRequested ? '#B3261E' : belowReorder && !s.reorderRequested ? '#8A4B00' : undefined
    return {
      sku: s.sku,
      name: s.name,
      onHand: s.onHand,
      reorderPoint: s.reorderPoint,
      reorderRequested: Boolean(s.reorderRequested),
      needed,
      left,
      status,
      color,
      needsAttention: short || belowReorder,
    }
  })

  const rows = filter.value === 'short' ? all.filter((r) => r.needsAttention || r.reorderRequested) : all
  return { rows }
})
</script>
