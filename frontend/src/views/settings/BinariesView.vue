<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/api'
import { useSettings } from './useSettings'
import SaveRow from './SaveRow.vue'
import ErrorTag from './ErrorTag.vue'
import { messageOf, useActionError } from '@/composables/useActionError'

/** `name` is the key in /api/binaries, `setting` the path override in /api/settings. */
const tools = [
  { name: 'ytdlp', label: 'yt-dlp', setting: 'ytdlp_bin' },
  { name: 'gallery-dl', label: 'gallery-dl', setting: 'gallerydl_bin' },
  { name: 'ffmpeg', label: 'ffmpeg', setting: 'ffmpeg_bin' },
]

interface BinaryStatus {
  name: string
  path: string
  exists: boolean
  version: string | null
}

const { settings, save, isOverridden, saved, error } = useSettings()
const binaries = ref<Record<string, BinaryStatus>>({})
/** Binaries with a download in flight, so each panel's button tracks its own download. */
const busy = ref(new Set<string>())
/** Per-binary feedback from the last "Download" or "Update" click, keyed by binary name. */
const downloadNotes = ref<Record<string, string>>({})

async function fetchBins() {
  binaries.value = await api('/api/binaries')
}

// The binary statuses' own load tag; the path settings report their load in the save row.
const { error: binsError, load: loadBins } = useActionError(fetchBins)

/** `ffmpeg -version` prints a whole line; the number is enough, and the title has the rest. */
function shortVersion(version: string | null) {
  return version ? version.replace(/^ffmpeg version (\S+).*$/s, '$1') : 'Installed'
}

async function download(name: string) {
  busy.value.add(name)
  downloadNotes.value[name] = ''
  try {
    const res = await api<BinaryStatus>(`/api/binaries/${encodeURIComponent(name)}`, { method: 'POST' })
    if (!res.exists) downloadNotes.value[name] = 'Downloaded, but the binary cannot run on this system'
  } catch (e) {
    downloadNotes.value[name] = `Download failed: ${messageOf(e)}`
  }
  try {
    await fetchBins()
  } catch (e) {
    // Keep the download's own note if there is one; otherwise say the refresh failed.
    downloadNotes.value[name] ||= `Reload failed: ${messageOf(e)}`
  } finally {
    busy.value.delete(name)
  }
}

onMounted(loadBins)
</script>

<template>
  <form class="settings-form" @submit.prevent="save(tools.map((t) => t.setting))">
    <ErrorTag :message="binsError" class="self-start" />
    <div class="rows">
      <div v-for="t in tools" :key="t.name" class="flex flex-col gap-2.5">
        <div class="row">
          <div class="row-main">
            <h2>{{ t.label }}</h2>
            <!-- Holds its line while loading so the page doesn't jump. -->
            <p class="row-meta min-h-[1.45em]">
              <template v-if="binaries[t.name]">
                <span v-if="binaries[t.name].exists" class="truncate" :title="binaries[t.name].version || undefined">{{ shortVersion(binaries[t.name].version) }}</span>
                <span v-else class="missing font-bold">Not installed</span>
              </template>
            </p>
          </div>
          <button
            type="button"
            class="btn btn-sm min-w-[9.5rem]"
            :disabled="!binaries[t.name] || busy.has(t.name)"
            @click="download(t.name)"
          >{{ busy.has(t.name) ? 'Downloading…' : binaries[t.name]?.exists === false ? 'Download' : 'Update' }}</button>
        </div>
        <ErrorTag :message="downloadNotes[t.name] ?? ''" class="self-start" />
        <label class="field">
          <span class="label">Path<span v-if="isOverridden(t.setting)" class="env-badge">Set by environment</span></span>
          <input v-model="settings[t.setting]" class="input" :placeholder="binaries[t.name]?.path" />
        </label>
      </div>
    </div>
    <SaveRow :saved="saved" :error="error" label="Save paths" />
  </form>
</template>
