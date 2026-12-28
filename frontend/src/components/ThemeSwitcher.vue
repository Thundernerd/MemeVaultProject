<script setup lang="ts">
import { computed } from 'vue'
import { useTheme } from '@/theme'
import Icon from '@/components/Icon.vue'

const { theme, setTheme } = useTheme()
const toggleLabel = computed(() => (theme.value === 'dark' ? 'Light mode' : 'Dark mode'))
</script>

<template>
  <button
    type="button"
    class="btn btn-sm btn-icon"
    :title="toggleLabel"
    :aria-label="toggleLabel"
    @click="setTheme(theme === 'dark' ? 'light' : 'dark')"
  >
    <Icon :name="theme === 'dark' ? 'sun' : 'moon'" />
  </button>
</template>
