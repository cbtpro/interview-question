<script setup lang="ts">
import { getScrollOffset, onContentUpdated, useData } from 'vitepress'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { studyUrl, useStudyStore, type Reading } from '../study-store.mts'

type Position = Pick<Reading, 'url' | 'title' | 'heading' | 'offset' | 'scrollY' | 'progress'>
type ReadingGeometry = { start: number; end: number; viewportOffset: number; headings: { id: string; top: number }[] }
type Article = { url: string; element: HTMLElement; headings: HTMLElement[]; geometry?: ReadingGeometry }

const { page, site } = useData()
const { state, ready, recordReading, markComplete } = useStudyStore()
const toolbar = ref<HTMLElement>()
const progress = ref(0)
const resumePoint = shallowRef<Reading>()
const articleUrl = computed(() => {
  const path = page.value.relativePath
  if (page.value.isNotFound || !path?.startsWith('posts/') || path === 'posts/index.md') return ''
  return studyUrl('/' + path.replace(/\.md$/, site.value.cleanUrls ? '' : '.html'))
})
const saved = computed(() => state.value.readings[articleUrl.value])
const completed = computed(() => saved.value?.completed ?? false)
const shownProgress = computed(() => completed.value ? 100 : progress.value)
const canResume = computed(() => ready.value && resumePoint.value !== undefined)

let mounted = false
let tracking = false
let article: Article | null = null
let resize: ResizeObserver | undefined
let initializeFrame: number | undefined
let measureFrame: number | undefined
let saveTimer: number | undefined
let measureForSave = false
let pending: Position | undefined
let lastPosition = 0
let toolbarVisible = true

function readHeadingElements(element: HTMLElement) {
  return Array.from(element.querySelectorAll<HTMLElement>(':is(h1,h2,h3,h4,h5,h6)[id]'))
}

function measureGeometry(current: Article): ReadingGeometry {
  const scrollY = window.scrollY
  const viewportOffset = getScrollOffset()
  const bounds = current.element.getBoundingClientRect()
  return {
    start: Math.max(0, scrollY + bounds.top - viewportOffset),
    end: scrollY + bounds.bottom - window.innerHeight,
    viewportOffset,
    headings: current.headings.map((element) => ({ id: element.id, top: scrollY + element.getBoundingClientRect().top })),
  }
}

function readPosition(current: Article): Position {
  const scrollY = window.scrollY
  const { start, end, viewportOffset, headings } = current.geometry ??= measureGeometry(current)
  const fraction = end <= start ? (scrollY >= end ? 1 : 0) : (scrollY - start) / (end - start)

  let heading = ''
  let offset = 0
  for (const { id, top } of headings) {
    const distance = scrollY + viewportOffset - top
    if (distance < 0) break
    heading = id
    offset = distance
  }

  return {
    url: current.url,
    title: page.value.title,
    heading,
    offset,
    scrollY,
    progress: Math.round(Math.max(0, Math.min(1, fraction)) * 100),
  }
}

function flushReading() {
  if (saveTimer !== undefined) window.clearTimeout(saveTimer)
  saveTimer = undefined
  if (!pending) return
  const entry = pending
  pending = undefined
  recordReading(entry)
}

function measure(save: boolean) {
  const current = article
  if (!current || current.url !== articleUrl.value || !current.element.isConnected) return
  const entry = readPosition(current)
  if (toolbarVisible) progress.value = entry.progress
  lastPosition = entry.scrollY

  if (save) {
    pending = entry
    if (saveTimer !== undefined) window.clearTimeout(saveTimer)
    saveTimer = window.setTimeout(flushReading, 300)
  }
}

function scheduleMeasure(save = false) {
  if (!tracking) return
  measureForSave ||= save
  if (measureFrame !== undefined) return
  measureFrame = window.requestAnimationFrame(() => {
    measureFrame = undefined
    const persist = measureForSave
    measureForSave = false
    measure(persist)
  })
}

function onScroll() {
  scheduleMeasure(window.scrollY !== lastPosition)
}

function onResize() {
  if (article) article.geometry = undefined
  scheduleMeasure()
}

function followReading(entry: Reading) {
  const heading = entry.heading && document.getElementById(entry.heading)
  const top = heading && article?.element.contains(heading)
    ? window.scrollY + heading.getBoundingClientRect().top + entry.offset - getScrollOffset()
    : entry.scrollY

  window.scrollTo({ top: Math.max(0, top), behavior: 'instant' })
}

async function resumeReading() {
  if (!resumePoint.value || !tracking) return
  const previous = resumePoint.value
  const current = article
  resumePoint.value = undefined
  await nextTick()
  if (!tracking || !current || article !== current) return
  current.geometry = undefined
  followReading(previous)
  measure(true)
  flushReading()
}

function changeCompletion() {
  if (!ready.value || !articleUrl.value) return
  flushReading()
  markComplete(articleUrl.value, !completed.value, page.value.title)
}

function stopTracking() {
  if (tracking && measureForSave) measure(true)
  tracking = false
  if (initializeFrame !== undefined) window.cancelAnimationFrame(initializeFrame)
  if (measureFrame !== undefined) window.cancelAnimationFrame(measureFrame)
  initializeFrame = undefined
  measureFrame = undefined
  measureForSave = false
  resize?.disconnect()
  flushReading()
}

function bindArticle() {
  if (!mounted || !ready.value) return
  const element = toolbar.value?.closest('.VPDoc')?.querySelector<HTMLElement>('.vp-doc')
  const url = articleUrl.value
  if (!url || !element) {
    stopTracking()
    article = null
    return
  }
  if (article?.url === url && article.element === element) {
    article.headings = readHeadingElements(element)
    onResize()
    return
  }

  stopTracking()
  const current = { url, element, headings: readHeadingElements(element) }
  article = current
  progress.value = 0
  lastPosition = 0
  resumePoint.value = undefined

  // The router settles the route scroll and hash target after mounting the article.
  initializeFrame = window.requestAnimationFrame(() => {
    initializeFrame = window.requestAnimationFrame(() => {
      initializeFrame = undefined
      if (article !== current || articleUrl.value !== url) return
      const previous = state.value.readings[url]
      const hash = window.location.hash
      const resume = !hash && new URLSearchParams(window.location.search).get('resume') === '1'
      if (previous && resume) followReading(previous)
      tracking = true

      if (!previous || resume || hash) {
        measure(true)
        flushReading()
      } else {
        // A normal visit to the top should keep the previous resume point available.
        measure(false)
        if (previous.scrollY > 32 && Math.abs(previous.scrollY - lastPosition) > 32) resumePoint.value = previous
        recordReading({ url, title: page.value.title })
      }

      resize?.observe(element)
      if (element.parentElement) resize?.observe(element.parentElement)
    })
  })
}

function onPageHide() {
  if (tracking && measureForSave) measure(true)
  flushReading()
}

function onVisibilityChange() {
  if (document.hidden) onPageHide()
}

onMounted(() => {
  mounted = true
  if (typeof ResizeObserver !== 'undefined') resize = new ResizeObserver(onResize)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize, { passive: true })
  window.addEventListener('pagehide', onPageHide)
  document.addEventListener('visibilitychange', onVisibilityChange)
  void nextTick(bindArticle)
})

watch([articleUrl, ready], () => { void nextTick(bindArticle) }, { flush: 'post' })
watch(toolbar, (element, _, onCleanup) => {
  if (!element || typeof IntersectionObserver === 'undefined') return
  const observer = new IntersectionObserver(([entry]) => {
    toolbarVisible = entry.isIntersecting
    if (toolbarVisible) scheduleMeasure()
  })
  observer.observe(element)
  onCleanup(() => observer.disconnect())
}, { flush: 'post' })
onContentUpdated(() => { void nextTick(bindArticle) })

onBeforeUnmount(() => {
  mounted = false
  stopTracking()
  article = null
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  window.removeEventListener('pagehide', onPageHide)
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<template>
  <section v-if="articleUrl" ref="toolbar" class="article-reading" aria-label="阅读进度">
    <div class="reading-status">
      <span class="reading-label">阅读进度</span>
      <progress :value="shownProgress" max="100" aria-label="阅读进度" />
      <span class="reading-percent" aria-hidden="true">{{ shownProgress }}%</span>
    </div>
    <div class="reading-actions">
      <button v-if="canResume" type="button" @click="resumeReading">从上次位置继续</button>
      <button
        type="button"
        class="reading-complete"
        :disabled="!ready"
        :aria-pressed="completed"
        @click="changeCompletion"
      >{{ completed ? '已完成' : '标记完成' }}</button>
    </div>
  </section>
</template>

<style scoped>
.article-reading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 9px 15px;
  margin: 0 0 13px;
  padding: 7px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
}

.reading-status,
.reading-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
}

.reading-label,
.reading-percent {
  color: var(--vp-c-text-2);
  font-size: .82rem;
}

.reading-percent {
  min-width: 2.5rem;
  font-variant-numeric: tabular-nums;
}

.reading-status progress {
  width: clamp(55px, 13vw, 112px);
  height: 7px;
  accent-color: var(--vp-c-brand-1);
}

.reading-actions button {
  padding: 3px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 5px;
  color: var(--vp-c-text-1);
  font-size: .8rem;
  font-weight: 580;
}

.reading-actions button:is(:hover, [aria-pressed='true']):not(:disabled) {
  border-color: var(--vp-c-brand-1);
  color: var(--vp-c-brand-1);
}

.reading-actions button[aria-pressed='true'] { background: var(--vp-c-brand-soft); }
.reading-actions button:disabled { color: var(--vp-c-text-3); }

.reading-actions button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 1px;
}
</style>
