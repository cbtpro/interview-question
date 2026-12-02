<script setup lang="ts">
import { useRouter, withBase } from 'vitepress'
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

interface SearchHit {
  url: string
  excerpt: string
  meta: { title?: string }
  sub_results?: { title: string; url: string; excerpt: string }[]
}

interface SearchEngine {
  options(options: { baseUrl: string; excerptLength: number }): Promise<void>
  search(query: string): Promise<{ results: { data(): Promise<SearchHit> }[] }>
  destroy(): Promise<void>
}

interface Result {
  href: string
  title: string
  section?: string
  excerpt: { text: string; matched: boolean }[]
}

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ close: [] }>()
const router = useRouter()
const dialog = ref<HTMLDialogElement>()
const input = ref<HTMLInputElement>()
const list = ref<HTMLUListElement>()
const query = ref('')
const results = ref<Result[]>([])
const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const revision = ref(0)
const retry = ref(0)
const searchSessionKey = 'interview-blog:search-query'
let enginePromise: Promise<SearchEngine> | undefined

function loadSearch() {
  if (!enginePromise) {
    const script = withBase('/pagefind/pagefind.js') + (import.meta.env.DEV ? '?v=' + revision.value : '')
    enginePromise = (import(/* @vite-ignore */ script) as Promise<SearchEngine>).then(async (engine) => {
      await engine.options({ baseUrl: withBase('/'), excerptLength: 22 })
      return engine
    }).catch((error: unknown) => {
      enginePromise = undefined
      throw error
    })
  }
  return enginePromise
}

function excerptParts(excerpt: string) {
  const template = document.createElement('template')
  template.innerHTML = excerpt
  return Array.from(template.content.childNodes, (node) => ({
    text: node.textContent ?? '', matched: node.nodeName === 'MARK',
  }))
}

function resultFrom(hit: SearchHit): Result | undefined {
  const section = hit.sub_results?.find((entry) => entry.title && entry.excerpt.includes('<mark>'))
  const target = new URL(section?.url ?? hit.url, window.location.origin)
  if (target.origin !== window.location.origin || !target.pathname.startsWith(withBase('/posts/'))) return
  return {
    href: target.pathname + target.search + target.hash,
    title: hit.meta.title || section?.title || '文章',
    section: section?.title !== hit.meta.title ? section?.title : undefined,
    excerpt: excerptParts(section?.excerpt ?? hit.excerpt),
  }
}

function syncDialog() {
  if (!dialog.value) return
  if (props.open && !dialog.value.open) {
    dialog.value.showModal()
    input.value?.focus()
  } else if (!props.open && dialog.value.open) {
    dialog.value.close()
  }
}

function closeDialog() {
  dialog.value?.close()
}

function onClose() {
  if (!dialog.value?.open) emit('close')
}

function selectResult(event: MouseEvent) {
  if (event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) closeDialog()
}

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return
  const links = Array.from(list.value?.querySelectorAll('a') ?? [])
  const index = links.findIndex((link) => link === event.target)
  if (event.key === 'Enter' && event.target === input.value && links[0]) {
    event.preventDefault()
    closeDialog()
    void router.go(links[0].href)
  } else if (event.key === 'ArrowDown' && (event.target === input.value || index >= 0) && links.length) {
    event.preventDefault()
    links[Math.min(index + 1, links.length - 1)].focus()
  } else if (event.key === 'ArrowUp' && index >= 0) {
    event.preventDefault()
    const previous = links[index - 1] ?? input.value
    previous?.focus()
  }
}

function invalidateSearch() {
  const previous = enginePromise
  enginePromise = undefined
  revision.value++
  if (previous) void previous.then((engine) => engine.destroy()).catch(() => {})
}

watch(() => props.open, syncDialog, { flush: 'post' })
onMounted(() => {
  try { query.value = sessionStorage.getItem(searchSessionKey) ?? '' } catch { /* storage can be blocked */ }
  syncDialog()
  import.meta.hot?.on('site-search:invalidate', invalidateSearch)
})
onBeforeUnmount(() => import.meta.hot?.off('site-search:invalidate', invalidateSearch))

watch([() => props.open, query, revision, retry], ([active, text], _, onCleanup) => {
  if (!active) return
  const term = text.trim()
  try { sessionStorage.setItem(searchSessionKey, text) } catch { /* storage can be blocked */ }
  results.value = []
  status.value = term ? 'loading' : 'idle'
  if (!term) return

  let current = true
  const timer = window.setTimeout(async () => {
    try {
      const engine = await loadSearch()
      if (!current) return
      const matches = await engine.search(term)
      if (!current) return
      const articles = await Promise.all(matches.results.slice(0, 10).map((match) => match.data()))
      if (!current) return
      results.value = articles.flatMap((hit) => resultFrom(hit) ?? [])
      status.value = 'ready'
      await nextTick()
      list.value?.parentElement?.scrollTo(0, 0)
    } catch {
      if (current) status.value = 'error'
    }
  }, 180)
  onCleanup(() => {
    current = false
    window.clearTimeout(timer)
  })
})
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="site-search-dialog" aria-labelledby="site-search-label" @close="onClose" @click.self="closeDialog" @keydown="onKeydown">
      <div class="search-panel">
        <header class="search-header">
          <div class="search-input">
            <label id="site-search-label" for="site-search-input">搜索文章</label>
            <input id="site-search-input" ref="input" v-model="query" type="search" placeholder="输入标题或正文关键词" maxlength="150" autocomplete="off" autofocus>
          </div>
          <button type="button" class="search-close" @click="closeDialog">关闭</button>
        </header>
        <div class="search-results" :aria-busy="status === 'loading'">
          <p v-if="status === 'idle'" class="search-message">输入关键词，查找文章和相关章节。</p>
          <p v-else-if="status === 'loading'" class="search-message" role="status">正在搜索…</p>
          <div v-else-if="status === 'error'" class="search-message">
            <p role="status">搜索暂时无法加载。</p>
            <button type="button" class="search-close" @click="retry++">重试</button>
          </div>
          <p v-else-if="!results.length" class="search-message" role="status">没有找到匹配的文章。</p>
          <ul v-else ref="list" class="search-list" aria-label="搜索结果">
            <li v-for="result in results" :key="result.href">
              <a :href="result.href" @click="selectResult">
                <strong>{{ result.title }}</strong>
                <span v-if="result.section" class="search-section">{{ result.section }}</span>
                <span v-if="result.excerpt.length" class="search-excerpt">
                  <template v-for="(part, index) in result.excerpt" :key="index">
                    <mark v-if="part.matched">{{ part.text }}</mark><template v-else>{{ part.text }}</template>
                  </template>
                </span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<style scoped>
.site-search-dialog {
  width: min(calc(100vw - 24px), 640px);
  max-width: none;
  max-height: min(76dvh, 680px);
  margin: min(12vh, 88px) auto auto;
  padding: 0;
  overflow: hidden;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  border: 1px solid var(--vp-c-divider);
  border-radius: 13px;
  box-shadow: var(--vp-shadow-3);
}
.site-search-dialog::backdrop { background: rgb(14 21 32 / .58); }
.search-panel { display: flex; flex-direction: column; max-height: inherit; }
.search-header { display: flex; align-items: end; gap: 10px; padding: 14px; border-bottom: 1px solid var(--vp-c-divider); }
.search-input { display: grid; flex: 1; min-width: 0; gap: 4px; }
.search-input label { font-size: .8125rem; font-weight: 650; }
.search-input input, .search-close {
  min-height: 40px;
  padding: 6px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
}
.search-input input { width: 100%; }
.search-close:hover, .search-input input:focus { border-color: var(--vp-c-brand-1); }
.search-results { min-height: 72px; overflow: auto; overscroll-behavior: contain; }
.search-message { padding: 14px; color: var(--vp-c-text-2); }
.search-message button { margin-top: 8px; }
.search-list { display: grid; gap: 5px; padding: 9px; }
.search-list a { display: grid; gap: 1px; padding: 8px 10px; border-radius: 6px; overflow-wrap: anywhere; }
.search-list a:hover, .search-list a:focus-visible { background: var(--vp-c-bg-soft); outline-color: var(--vp-c-brand-1); }
.search-section { color: var(--vp-c-brand-1); font-size: .875rem; }
.search-excerpt { color: var(--vp-c-text-2); font-size: .8125rem; }
.search-excerpt mark { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
</style>
