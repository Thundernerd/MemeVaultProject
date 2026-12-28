<script setup lang="ts">
import { ACCENTS, useTheme } from '@/theme'

const { accent, setAccent } = useTheme()
</script>

<template>
  <div class="field" role="group" aria-labelledby="accent-label">
    <span id="accent-label" class="label">Accent color</span>
    <div class="swatches">
      <button
        v-for="a in ACCENTS"
        :key="a"
        type="button"
        class="swatch"
        :data-accent="a"
        :title="a"
        :aria-label="a"
        :aria-pressed="accent === a"
        @click="setAccent(a)"
      />
    </div>
  </div>
</template>
