<script setup lang="ts">
/** The app's icon set: 24x24 square-cap strokes in the current text colour. Decorative, so label the control around it. */
const PATHS = {
  close: 'M5 5l14 14M19 5L5 19',
  menu: 'M3 6h18M3 12h18M3 18h18',
  moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19',
} as const

defineProps<{ name: keyof typeof PATHS }>()
</script>

<template>
  <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
    <path :d="PATHS[name]" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" />
  </svg>
</template>
