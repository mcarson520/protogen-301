<template>
  <v-app>
    <SitePasswordDialog />
    <v-toolbar
      flat
      density="comfortable"
    >
      <v-toolbar-title>
        <span class="font-weight-bold">Florida Glass Coatings</span> Operations Board
      </v-toolbar-title>
    </v-toolbar>
    <v-main>
      <v-container class="pt-10">
        <div
          v-if="status === 'ready' && view"
          class="d-flex flex-wrap justify-space-between align-start ga-3 mb-6"
        >
          <p class="text-h4 font-weight-regular">
            Good morning David
          </p>
          <v-chip
            size="large"
            variant="outlined"
            class="num"
          >
            {{ formatDay(view.today) }}<span v-if="view.todayHighF !== null">&nbsp;|&nbsp;{{ view.todayHighF }}°F</span>
          </v-chip>
        </div>
        <div
          v-if="status === 'ready'"
          class="d-flex flex-wrap align-center ga-3 mb-2"
        >
          <v-tabs
            v-if="!isPhone"
            class="top-nav-tabs flex-grow-1"
            color="primary"
          >
            <v-tab
              v-for="item in navItems"
              :key="item.path"
              :to="item.path"
              :text="item.title"
            />
          </v-tabs>
        </div>
        <v-alert
          v-if="status === 'error'"
          type="error"
          variant="tonal"
          title="Data failed to load"
        >
          {{ errorMessage }}
          <template #append>
            <v-btn
              variant="outlined"
              @click="load"
            >
              Retry
            </v-btn>
          </template>
        </v-alert>
        <v-progress-linear
          v-else-if="status === 'loading'"
          indeterminate
        />
        <router-view v-else />
      </v-container>
    </v-main>
    <v-footer
      v-if="status === 'ready'"
      class="justify-center ga-2 text-body-2 pb-16 pb-md-4"
    >
      <v-btn
        variant="text"
        size="small"
        @click="toggleEmptyDay"
      >
        {{ isEmptyDay ? 'View sample day' : 'View empty day' }}
      </v-btn>
      <v-btn
        variant="text"
        size="small"
        @click="resetDemo"
      >
        Reset demo
      </v-btn>
    </v-footer>
    <v-bottom-navigation
      v-if="isPhone && status === 'ready'"
      grow
    >
      <v-btn
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        :text="item.title"
      />
    </v-bottom-navigation>
  </v-app>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useDisplay } from 'vuetify'
import SitePasswordDialog from './components/SitePasswordDialog.vue'
import { useDemoData } from './data/useDemoData'
import { navItems } from './router'
import { formatDay } from './utils/dates'

const { status, errorMessage, load, resetDemo, data, scenario } = useDemoData()
const { width } = useDisplay()
const isPhone = computed(() => width.value < 600)
const isEmptyDay = computed(() => scenario.value === 'empty')

// Reloads on the same page with the scenario flipped, so every view loads the matching data.
function toggleEmptyDay() {
  const url = new URL(window.location.href)
  if (isEmptyDay.value) url.searchParams.delete('scenario')
  else url.searchParams.set('scenario', 'empty')
  window.location.href = url.toString()
}

// Greeting, date, and high are shown on every page, so they're computed here once.
const view = computed(() => {
  const d = data.value
  if (!d) return null
  const today = d.company.demoNow.slice(0, 10)
  const todayHighF = d.weather.forecast.west?.find((f) => f.date === today)?.highF ?? null
  return { today, todayHighF }
})

onMounted(load)
</script>
