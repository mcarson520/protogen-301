<template>
  <v-app>
    <v-toolbar
      flat
      density="comfortable"
    >
      <v-toolbar-title>
        <span class="font-weight-bold">Florida Glass Coatings</span> Operations Board
      </v-toolbar-title>
      <template #append>
        <v-btn
          variant="text"
          :disabled="status !== 'ready'"
          @click="resetDemo"
        >
          Reset demo
        </v-btn>
      </template>
    </v-toolbar>
    <v-main>
      <v-container class="pt-10">
        <div
          v-if="status === 'ready' && route.path === '/' && view"
          class="d-flex flex-wrap justify-space-between align-start ga-3 mb-6"
        >
          <h1 class="text-h4 font-weight-regular">
            Good morning David
          </h1>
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
            class="flex-grow-1"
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
import { useRoute } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useDemoData } from './data/useDemoData'
import { navItems } from './router'
import { formatDay } from './utils/dates'

const { status, errorMessage, load, resetDemo, data } = useDemoData()
const route = useRoute()
const { width } = useDisplay()
const isPhone = computed(() => width.value < 768)

// Greeting header shows only on Today, so it mirrors the Today view's date and high.
// Display value from the Figma design. The forecast for the day is still used by the weather flags.
const displayTempF = 70

const view = computed(() => {
  const d = data.value
  if (!d) return null
  const today = d.company.demoNow.slice(0, 10)
  return { today, todayHighF: displayTempF }
})

onMounted(load)
</script>
