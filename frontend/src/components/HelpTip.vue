<script setup lang="ts">
import { useId } from 'vue'

/**
 * A "?" button that shows the slotted help on hover, focus or tap. Put it inside a
 * `.has-tip` element, next to the label it explains: the text spans that element.
 */
defineProps<{ label: string }>()
const id = useId()

function dismiss(e: KeyboardEvent) {
  ;(e.currentTarget as HTMLElement).blur()
}
</script>

<template>
  <span class="tip">
    <button type="button" class="tip-btn" :aria-label="`Help: ${label}`" :aria-describedby="id" @keydown.esc="dismiss">?</button>
    <span :id="id" class="tip-text" role="tooltip"><slot /></span>
  </span>
</template>
