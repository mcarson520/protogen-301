<template>
  <v-dialog
    :model-value="locked"
    persistent
    max-width="380"
  >
    <v-card>
      <v-card-title class="text-h6 pt-5">
        Enter password
      </v-card-title>
      <v-card-text>
        <v-text-field
          v-model="entry"
          type="password"
          label="Password"
          autofocus
          :error-messages="error ? ['Incorrect password'] : []"
          @keyup.enter="submit"
        />
      </v-card-text>
      <v-card-actions class="px-4 pb-4">
        <v-spacer />
        <v-btn
          color="primary"
          variant="flat"
          @click="submit"
        >
          Unlock
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const STORAGE_KEY = 'p301-unlocked'
const expected = import.meta.env.VITE_SITE_PASSWORD as string | undefined

const locked = ref(!!expected && sessionStorage.getItem(STORAGE_KEY) !== '1')
const entry = ref('')
const error = ref(false)

function submit() {
  if (entry.value === expected) {
    sessionStorage.setItem(STORAGE_KEY, '1')
    locked.value = false
    error.value = false
  } else {
    error.value = true
  }
}
</script>
