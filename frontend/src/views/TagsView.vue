<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { api, type TagWithCount } from '@/api'
import { useActionError } from '@/composables/useActionError'
import Icon from '@/components/Icon.vue'

const tags = ref<TagWithCount[]>([])
const loaded = ref(false)

async function fetchTags() {
  tags.value = await api('/api/tags')
  loaded.value = true
}

const { error, attempt, load } = useActionError(fetchTags)

const unused = computed(() => tags.value.filter((t) => t.usage_count === 0))

const deleteTag = (id: string) => api('/api/tags', { method: 'DELETE', body: JSON.stringify({ id }) })

async function remove(id: string) {
  if (!confirm('Delete this tag?')) return
  await attempt('Delete failed', () => deleteTag(id))
}

/** Deletes unused tags one by one, stopping at the first failure; the reload then shows which ones went. */
function deleteUnused() {
  return attempt('Delete failed', async () => {
    for (const t of unused.value) await deleteTag(t.id)
  })
}

const grouped = computed(() => {
  const map = new Map<string, TagWithCount[]>()
  for (const t of tags.value) {
    const ns = t.name.includes(':') ? t.name.split(':')[0] : 'other'
    if (!map.has(ns)) map.set(ns, [])
    map.get(ns)!.push(t)
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b))
})

/** The name without its `namespace:`, which the group's heading already shows. */
function shortName(name: string) {
  return name.slice(name.indexOf(':') + 1) || name
}

onMounted(load)
</script>

<template>
  <div class="flex flex-col gap-5 pb-12">
    <div class="page-head">
      <h1>Tags</h1>
      <div v-if="unused.length" class="tools">
        <button class="btn" type="button" @click="deleteUnused">Delete unused tags</button>
      </div>
    </div>
    <div class="tag-groups">
      <div v-if="error" class="state state-error" role="alert">
        <p class="state-text">{{ error }}</p>
      </div>
      <!-- Tags from the last successful load stay listed under the error until a reload succeeds. -->
      <div v-else-if="!loaded" role="status" aria-label="Loading">
        <div class="skeleton h-24" />
      </div>
      <div v-else-if="!tags.length" class="state state-empty" role="status">
        <p class="state-text">No tags yet</p>
        <p class="state-hint">Tag media to filter the vault by topic, site or type.</p>
      </div>
      <section v-for="[ns, list] in grouped" :key="ns" class="tag-group">
        <h2>{{ ns }}</h2>
        <div class="tag-list">
          <div v-for="t in list" :key="t.id" class="tag" :class="{ 'tag-unused': !t.usage_count }">
            <span class="tag-name" :title="t.name">{{ shortName(t.name) }}</span>
            <span class="tag-count" :title="`${t.usage_count} items`">{{ t.usage_count }}</span>
            <button class="tag-del" type="button" :aria-label="`Delete tag ${t.name}`" @click="remove(t.id)"><Icon name="close" /></button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.tag-groups { display: flex; flex-direction: column; gap: 32px; }
.tag-group { display: flex; flex-direction: column; gap: 12px; }
.tag-list { display: flex; flex-wrap: wrap; gap: 10px; }
.tag {
  display: flex; align-items: center; max-width: 100%; min-width: 0; padding-left: 10px;
  border: var(--bw-thin) solid var(--border); background: var(--surface-1);
  font-family: var(--font-mono); font-size: 0.82rem; font-weight: 700;
}
.tag-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.tag-count { padding-left: 8px; color: var(--text-muted); font-variant-numeric: tabular-nums; }
.tag-unused { border-style: dashed; color: var(--text-muted); }
.tag-del { display: grid; place-items: center; width: 34px; height: 34px; border: 0; background: none; color: var(--text-muted); cursor: pointer; }
.tag-del .icon { width: 12px; height: 12px; }
.tag-del:hover { background: var(--danger); color: var(--on-danger); }
.tag-del:focus-visible { outline: var(--bw) dashed var(--accent); outline-offset: 3px; }
</style>
