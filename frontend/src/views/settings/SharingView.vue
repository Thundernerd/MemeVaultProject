<script setup lang="ts">
import { useSettings } from './useSettings'
import SaveRow from './SaveRow.vue'

const { settings, save, saved, error } = useSettings()
</script>

<template>
  <form
    class="settings-form"
    @submit.prevent="save(['share_default_expiry_days', 'share_default_allow_download', 'share_base_url', 'random_mode'])"
  >
    <label class="field">
      <span class="label">Links expire after (days)</span>
      <input v-model="settings.share_default_expiry_days" placeholder="Never" class="input" />
    </label>
    <label class="check">
      <input
        type="checkbox"
        :checked="settings.share_default_allow_download !== '0'"
        @change="settings.share_default_allow_download = ($event.target as HTMLInputElement).checked ? '1' : '0'"
      />
      Allow downloads from new links
    </label>
    <label class="field">
      <span class="label">Public URL for link previews</span>
      <input v-model="settings.share_base_url" placeholder="https://memes.example.com" class="input" />
    </label>
    <label class="field">
      <span class="label">Pick random media from</span>
      <select v-model="settings.random_mode" class="select">
        <option value="flag">Items marked “Include in random”</option>
        <option value="shared">Items with a share link</option>
      </select>
    </label>
    <SaveRow :saved="saved" :error="error" />
  </form>
</template>
