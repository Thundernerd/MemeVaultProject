<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { api, isActive, isChatSource, type QueueItem } from '@/api'
import { useActionError } from '@/composables/useActionError'
import AddUrlModal from '@/components/AddUrlModal.vue'
import DownloadProgress from '@/components/DownloadProgress.vue'

const items = ref<QueueItem[]>([])
const loaded = ref(false)
const addOpen = ref(false)
let timer: number | undefined

async function fetchQueue() {
  items.value = await api('/api/queue')
  loaded.value = true
}

const { error, attempt, load } = useActionError(fetchQueue)

/** The stored downloader id under the tool's own name. */
function downloaderName(id: string) {
  return id === 'ytdlp' ? 'yt-dlp' : id
}

function cancel(id: string) {
  return attempt('Cancel failed', () => api(`/api/queue/${id}`, { method: 'PATCH', body: JSON.stringify({ action: 'cancel' }) }))
}

function remove(id: string) {
  return attempt('Remove failed', () => api(`/api/queue/${id}`, { method: 'DELETE' }))
}

function retry(item: QueueItem) {
  return attempt('Retry failed', () =>
    api('/api/downloads', {
      method: 'POST',
      body: JSON.stringify({ url: item.url, downloader: item.downloader }),
    }),
  )
}

onMounted(() => {
  load()
  timer = window.setInterval(load, 100)
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="flex flex-col gap-5 pb-12">
    <div class="page-head">
      <h1>Queue</h1>
      <div class="tools">
        <button class="btn btn-primary" type="button" @click="addOpen = true">Add media</button>
      </div>
    </div>
    <div class="rows">
      <div v-if="error" class="state state-error" role="alert">
        <p class="state-text">{{ error }}</p>
      </div>
      <!-- Rows from the last successful poll stay listed under the error, as before. -->
      <div v-else-if="!loaded" role="status" aria-label="Loading">
        <div class="skeleton h-12" />
      </div>
      <div v-else-if="!items.length" class="state state-empty" role="status">
        <p class="state-text">Queue is empty</p>
        <p class="state-hint">Follow, cancel and retry downloads here.</p>
      </div>
      <article v-for="item in items" :key="item.id" class="flex flex-col gap-2.5">
        <div class="row q-top">
          <div class="row-main">
            <p class="q-url truncate" :title="item.url">{{ item.url }}</p>
            <div class="row-meta">
              <!-- While active, the progress label below says it. -->
              <span v-if="!isActive(item.status)" class="q-status" :class="{ 'q-failed': item.status === 'failed' }">{{ item.status }}</span>
              <span>{{ downloaderName(item.downloader) }}</span>
              <span v-if="item.source_label">via {{ item.source_label }}</span>
            </div>
          </div>
          <div class="row-actions">
            <button
              v-if="isActive(item.status)"
              class="btn btn-sm"
              type="button"
              @click="cancel(item.id)"
            >Cancel</button>
            <button
              v-if="!isChatSource(item.source) && (item.status === 'failed' || item.status === 'cancelled')"
              class="btn btn-sm"
              type="button"
              @click="retry(item)"
            >Retry</button>
            <button class="btn btn-sm" type="button" @click="remove(item.id)">Remove</button>
          </div>
        </div>
        <DownloadProgress :status="item.status" :progress="item.progress" />
        <p v-if="item.error" class="q-error">{{ item.error }}</p>
      </article>
    </div>
    <AddUrlModal v-model:open="addOpen" @done="load" />
  </div>
</template>

<style scoped>
.q-url { font-family: var(--font-mono); font-size: 0.85rem; font-weight: 700; }
.q-status { text-transform: capitalize; }
.q-failed { color: var(--danger); font-weight: 700; }
.q-error { font-family: var(--font-mono); font-size: 0.78rem; overflow-wrap: anywhere; }

@media (max-width: 767px) {
  .q-top { flex-direction: column; align-items: stretch; }
}
</style>
