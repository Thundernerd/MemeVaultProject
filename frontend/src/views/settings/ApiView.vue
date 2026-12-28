<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { api } from '@/api'
import { useActionError } from '@/composables/useActionError'
import { formatDate } from '@/format'
import HelpTip from '@/components/HelpTip.vue'
import SaveRow from './SaveRow.vue'

interface ApiKeyRow {
  id: string
  name: string
  permission: string
  created_at: string
  last_used_at: string | null
  key?: string
}

const keys = ref<ApiKeyRow[]>([])
const name = ref('')
const permission = ref<'read' | 'read_write'>('read_write')
const created = ref<ApiKeyRow | null>(null)

async function fetchKeys() {
  keys.value = await api('/api/api-keys')
}

const { error, attempt, load } = useActionError(fetchKeys)

async function create() {
  // Hide the last key so it isn't shown next to a failed create as if it were the new one.
  created.value = null
  await attempt('Create failed', async () => {
    created.value = await api('/api/api-keys', {
      method: 'POST',
      body: JSON.stringify({ name: name.value, permission: permission.value }),
    })
    name.value = ''
  })
}

async function revoke(id: string) {
  await attempt('Revoke failed', () => api(`/api/api-keys/${id}`, { method: 'DELETE' }))
}

onMounted(load)
</script>

<template>
  <div class="stack-lg">
    <form class="settings-form" @submit.prevent="create">
      <div class="two-col has-tip">
        <div class="field">
          <div class="label-row">
            <label for="key-name" class="label">Key name</label>
            <HelpTip label="Key name">
              Shown in the queue on items this key adds with <code>POST /api/v1/submit</code>.
              Send <code>includeInRandom: true</code> to include an item in random once it finishes.
            </HelpTip>
          </div>
          <input id="key-name" v-model="name" required class="input" />
        </div>
        <label class="field">
          <span class="label">Access</span>
          <select v-model="permission" class="select">
            <option value="read">Read only</option>
            <option value="read_write">Read and write</option>
          </select>
        </label>
      </div>
      <SaveRow label="Create key" :error="error" />
    </form>
    <div v-if="created?.key" class="reveal" role="status">
      <p class="font-bold">Copy this key now. It won't be shown again.</p>
      <code class="reveal-key">{{ created.key }}</code>
    </div>
    <div class="rows">
      <div v-for="k in keys" :key="k.id" class="row">
        <div class="row-main">
          <p class="font-bold truncate">{{ k.name }}</p>
          <p class="row-meta">
            <span>{{ k.permission === 'read' ? 'Read only' : 'Read and write' }}</span>
            <span>Created {{ formatDate(k.created_at) }}</span>
          </p>
        </div>
        <button type="button" class="btn btn-sm btn-danger" @click="revoke(k.id)">Revoke</button>
      </div>
    </div>
  </div>
</template>
