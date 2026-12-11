<template>
  <div v-if="view">
    <h1 class="text-h5 mb-1">
      People
    </h1>
    <p class="text-body-2 mb-4">
      {{ view.availableCount }} available · {{ view.outCount }} out. Move someone to another crew or mark them out.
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
              size="small"
              label
            >
              {{ ROLE_LABEL[person.role] }}
            </v-chip>
            <v-chip
              v-if="person.status === 'out'"
              size="small"
              label
              color="#8A4B00"
              variant="flat"
            >
              Out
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
            :model-value="person.crewId"
            :items="crewItems"
            label="Crew"
            density="compact"
            hide-details
            style="max-width: 240px"
            @update:model-value="(value) => moveTo(person.id, value)"
          />
          <v-switch
            :model-value="person.status === 'available'"
            :label="person.status === 'available' ? 'Available' : 'Out today'"
            color="primary"
            density="compact"
            hide-details
            inset
            @update:model-value="(value) => setAvailable(person.id, Boolean(value))"
          />
        </v-card-actions>
      </v-card>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useDemoData } from '../data/useDemoData'

const { data, updateRecord } = useDemoData()

const ROLE_LABEL = { lead: 'Lead', installer: 'Installer', floater: 'Floater' } as const

const crewItems = computed(() => [
  { title: 'Unassigned', value: null },
  ...(data.value?.crews.map((c) => ({ title: `${c.name} (${c.id})`, value: c.id })) ?? []),
])

function moveTo(personId: string, crewId: string | null): void {
  updateRecord('people', personId, { crewId })
}

function setAvailable(personId: string, available: boolean): void {
  updateRecord('people', personId, { status: available ? 'available' : 'out' })
}

const view = computed(() => {
  const d = data.value
  if (!d) return null
  const groups = d.crews.map((crew) => ({
    key: crew.id,
    title: `${crew.name} · ${crew.id}`,
    people: d.people.filter((p) => p.crewId === crew.id),
  }))
  const unassigned = d.people.filter((p) => p.crewId === null)
  if (unassigned.length > 0) groups.push({ key: 'unassigned', title: 'Unassigned', people: unassigned })
  return {
    groups,
    availableCount: d.people.filter((p) => p.status === 'available').length,
    outCount: d.people.filter((p) => p.status === 'out').length,
  }
})
</script>
