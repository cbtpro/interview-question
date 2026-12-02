<script setup lang="ts">
import { defineAsyncComponent, onMounted, onUnmounted, ref } from 'vue'

const SearchDialog = defineAsyncComponent(() => import('./SearchDialog.vue'))
const loaded = ref(false)
const open = ref(false)

function openSearch() {
  loaded.value = true
  open.value = true
}

function onShortcut(event: KeyboardEvent) {
  if (event.defaultPrevented || event.isComposing) return
  const target = event.target
  const editing = target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select'))
  const shortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k'
  if ((!shortcut && (event.key !== '/' || editing || event.altKey)) || open.value) return
  event.preventDefault()
  openSearch()
}

onMounted(() => window.addEventListener('keydown', onShortcut))
onUnmounted(() => window.removeEventListener('keydown', onShortcut))
</script>

<template>
  <button class="site-search-trigger" type="button" aria-label="搜索文章" aria-haspopup="dialog" @click="openSearch">
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5" />
      <path d="m12 12 4 4" stroke-linecap="round" />
    </svg>
    <span>搜索</span>
    <kbd aria-hidden="true">Ctrl K</kbd>
  </button>
  <SearchDialog v-if="loaded" :open="open" @close="open = false" />
</template>

<style scoped>
.site-search-trigger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  margin-inline-start: clamp(12px, 3vw, 32px);
  margin-inline-end: 14px;
  padding: 0 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  color: var(--vp-c-text-2);
  background: var(--vp-c-bg-soft);
  font-size: .8125rem;
}
.site-search-trigger:hover { border-color: var(--vp-c-brand-1); color: var(--vp-c-text-1); }
kbd { padding: 1px 4px; border-radius: 3px; background: var(--vp-c-bg); font: inherit; font-size: .7rem; }
@media (max-width: 767px) {
  .site-search-trigger { justify-content: center; min-width: 36px; margin-inline-end: 4px; }
  .site-search-trigger span, kbd { display: none; }
}
</style>
