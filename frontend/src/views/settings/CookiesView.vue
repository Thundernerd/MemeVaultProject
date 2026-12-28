<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/api'
import { useActionError } from '@/composables/useActionError'
import { formatDate } from '@/format'
import ErrorTag from './ErrorTag.vue'

type CookieTool = 'ytdlp' | 'gallerydl'
const tools: { id: CookieTool; label: string }[] = [
  { id: 'ytdlp', label: 'yt-dlp' },
  { id: 'gallerydl', label: 'gallery-dl' },
]

interface CookieStatus {
  exists: boolean
  modifiedAt: string | null
}

const status = ref<Partial<Record<CookieTool, CookieStatus>>>({})

async function fetchCookies() {
  for (const { id } of tools) status.value[id] = await api<CookieStatus>(`/api/cookies/${id}`)
}

const { error, attempt, load } = useActionError(fetchCookies)

async function upload(tool: CookieTool, e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  // Reset so picking the same file again (a retry) fires another change event.
  input.value = ''
  const fd = new FormData()
  fd.append('file', file)
  await attempt('Upload failed', () => api(`/api/cookies/${tool}`, { method: 'POST', body: fd }))
}

async function remove(tool: CookieTool) {
  await attempt('Delete failed', () => api(`/api/cookies/${tool}`, { method: 'DELETE' }))
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-4">
    <ErrorTag :message="error" class="self-start" />
    <div class="rows">
      <div v-for="t in tools" :key="t.id" class="row flex-wrap">
        <div class="row-main">
          <h2>{{ t.label }}</h2>
          <p class="row-meta min-h-[1.45em]">
            <template v-if="status[t.id]?.exists">Uploaded {{ formatDate(status[t.id]?.modifiedAt ?? '') }}</template>
            <template v-else-if="status[t.id]">No cookies</template>
          </p>
        </div>
        <div class="row-actions">
          <button v-if="status[t.id]?.exists" type="button" class="btn btn-sm btn-danger" @click="remove(t.id)">Delete</button>
          <label class="btn btn-sm file-btn">
            Upload cookies.txt
            <input type="file" accept=".txt" class="sr-only" @change="upload(t.id, $event)" />
          </label>
        </div>
      </div>
    </div>
  </div>
</template>
