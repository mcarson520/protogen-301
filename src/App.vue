<template>
  <v-app>
    <v-app-bar
      flat
      density="comfortable"
    >
      <v-app-bar-title>Morning Ops Board</v-app-bar-title>
      <template #append>
        <v-btn
          variant="text"
          :disabled="status !== 'ready'"
          @click="resetDemo"
        >
          Reset demo
        </v-btn>
      </template>
    </v-app-bar>
    <v-main>
      <v-container>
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
          <v-btn-toggle
            v-model="market"
            mandatory
            density="comfortable"
            variant="outlined"
            divided
            aria-label="Market filter"
          >
            <v-btn
              v-for="(label, value) in MARKET_LABELS"
              :key="value"
              :value="value"
              :text="label"
            />
          </v-btn-toggle>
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
import { useDisplay } from 'vuetify'
import { useDemoData } from './data/useDemoData'
import { MARKET_LABELS, useMarketFilter } from './composables/useMarketFilter'
import { navItems } from './router'

const { status, errorMessage, load, resetDemo } = useDemoData()
const { market } = useMarketFilter()
const { width } = useDisplay()
const isPhone = computed(() => width.value < 768)

onMounted(load)
</script>
