<template>
  <div v-if="view">
    <h1 class="text-h5 mb-1">
      People
    </h1>
    <p class="text-body-2 mb-4">
      {{ view.availableCount }} available today · {{ view.outCount }} out sick or unavailable. Set each person's status for today.
    </p>

    <section
      v-for="group in view.groups"
      :key="group.key"
      class="mb-6"
      :aria-labelledby="`group-${group.key}`"
    >
      <h2
        :id="`group-${group.key}`"
        class="text-subtitle-1 font-weight-medium mb-2"
      >
        {{ group.title }}
        <span class="text-body-2">· {{ group.people.length }}</span>
      </h2>

      <v-card
        v-for="person in group.people"
        :key="person.id"
        class="mb-3"
        variant="outlined"
      >
        <v-card-item>
          <div class="d-flex align-center flex-wrap ga-2">
            <span class="text-subtitle-1 font-weight-medium">{{ person.name }}</span>
            <v-chip
              v-if="person.liftCertified"
              size="small"
              label
            >
              Lift certified
            </v-chip>
            <v-chip
              v-if="person.todayStatus === 'out_sick' || person.todayStatus === 'unavailable'"
              size="small"
              label
              color="#8A4B00"
              variant="flat"
            >
              {{ STATUS_LABEL[person.todayStatus] }}
            </v-chip>
          </div>
          <div
            v-if="person.note"
            class="text-body-2"
          >
            {{ person.note }}
          </div>
        </v-card-item>
        <v-card-actions class="flex-wrap ga-2">
          <v-select
            :model-value="person.todayStatus"
            :items="statusItems"
            label="Today"
            density="compact"
            hide-details
            style="max-width: 240px"
            @update:model-value="(value) => setStatus(person.id, value)"
          />
        </v-card-actions>
      </v-card>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDemoData } from '../data/useDemoData'
import type { Person } from '../data/types'

const { data, updateRecord } = useDemoData()

const STATUS_LABEL = {
  available: 'Available',
  booked: 'Booked',
  unavailable: 'Unavailable',
  out_sick: 'Out sick',
} as const

const statusItems = Object.entries(STATUS_LABEL).map(([value, title]) => ({ title, value }))

function setStatus(personId: string, todayStatus: Person['todayStatus']): void {
  updateRecord('people', personId, { todayStatus })
}

const view = computed(() => {
  const d = data.value
  if (!d) return null
  const groups = [
    { key: 'full-time', title: 'Full-time', people: d.people.filter((p) => p.employment === 'full_time') },
    { key: 'on-call', title: 'On-call pool', people: d.people.filter((p) => p.employment === 'on_call') },
  ]
  return {
    groups,
    availableCount: d.people.filter((p) => p.todayStatus === 'available').length,
    outCount: d.people.filter((p) => p.todayStatus === 'out_sick' || p.todayStatus === 'unavailable').length,
  }
})
</script>
