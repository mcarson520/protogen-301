<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  available: number
  needed: number
}>()

const percent = computed(() => (props.needed > 0 ? Math.min(100, (props.available / props.needed) * 100) : 100))
const met = computed(() => props.available >= props.needed)
</script>

<template>
  <div class="staffing-progress">
    <div class="text-body-2 mb-1">
      {{ available }}/{{ needed }} assigned
    </div>
    <v-progress-linear
      :model-value="percent"
      :color="met ? 'success' : 'warning'"
      rounded
      height="6"
    />
  </div>
</template>

<style scoped>
.staffing-progress {
  min-width: 140px;
}
</style>
