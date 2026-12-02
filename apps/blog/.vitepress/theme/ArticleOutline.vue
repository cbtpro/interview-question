<script setup lang="ts">
import { getScrollOffset, onContentUpdated, useData } from 'vitepress'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import ArticleOutlineList, { type OutlineNode } from './ArticleOutlineList.vue'

type HeadingRange = number | [number, number] | 'deep' | false
type OutlineConfig = HeadingRange | { level?: HeadingRange; label?: string }
type Segment = { start: number; end: number }
const HEADING_URL_INTERVAL = 180

const { frontmatter } = useData()
const config = computed<OutlineConfig | undefined>(() => frontmatter.value.articleOutline)
const range = computed(() => {
  const value = config.value
  return value && typeof value === 'object' && !Array.isArray(value) ? value.level : value
})
const article = shallowRef<HTMLElement | null>(null)
const tree = shallowRef<OutlineNode[]>([])
const headings = shallowRef<OutlineNode[]>([])
const activeIds = shallowRef(new Set<string>())
const currentId = ref('')
const outline = ref<HTMLElement | null>(null)
const toggle = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLDivElement | null>(null)
const content = ref<HTMLDivElement | null>(null)
const railPath = ref('')
const railRange = shallowRef<Segment>()
const railClip = computed(() => railRange.value ? {
  '--rail-start': railRange.value.start + 'px',
  '--rail-end': railRange.value.end + 'px',
} : undefined)
const desktopTarget = shallowRef<HTMLElement | null>(null)
const wideScreen = ref(false)
const isOpen = ref(false)
const compact = computed(() => !wideScreen.value || !desktopTarget.value)
const label = computed(() => {
  const value = config.value
  return typeof value === 'object' && !Array.isArray(value) && value?.label || (compact.value ? '本页目录' : '目录')
})
const lastId = computed(() => headings.value.at(-1)?.id ?? '')
const currentTitle = computed(() => headings.value.find(({ id }) => id === currentId.value)?.title ?? '')

let headingGeometry: ReturnType<typeof measureHeadings> | undefined
let railSegments = new Map<string, Segment>()
let activeHeadings: string[] = []
let revealHeading = ''
let reducedMotion: MediaQueryList | undefined
let wideViewport: MediaQueryList | undefined
let frame: number | undefined
let railFrame: number | undefined
let locationFrame: number | undefined
let headingUrlTimer: number | undefined
let lastHeadingUrlWrite = -Infinity
let scrolled = false
let reflectingScroll = false
let needsMeasure = true
let mounted = false

function refreshHeadings() {
  if (!mounted) return

  article.value = document.querySelector<HTMLElement>('.VPDoc .vp-doc')
  desktopTarget.value = document.getElementById('article-outline-desktop')
  const setting = range.value
  const [min, max] = Array.isArray(setting) ? setting
    : setting === 'deep' ? [2, 6]
    : typeof setting === 'number' ? [setting, setting]
    : [1, 4]
  const all = article.value?.querySelectorAll<HTMLElement>(':is(h1,h2,h3,h4,h5,h6)[id]') ?? []
  const roots: OutlineNode[] = []
  const parents: OutlineNode[] = []
  const found: OutlineNode[] = []
  let ignoredLevel = 0

  if (setting !== false) {
    for (const element of all) {
      const level = Number(element.tagName.slice(1))
      if (ignoredLevel && level > ignoredLevel) continue
      ignoredLevel = 0
      if (element.classList.contains('ignore-header')) {
        ignoredLevel = level
        continue
      }
      if (level < min || level > max) continue

      const title = [...element.childNodes]
        .filter((child) => !(child instanceof Element && child.matches('.header-anchor, .VPBadge, .footnote-ref, .ignore-header')))
        .map((child) => child.textContent ?? '')
        .join('')
        .replace(/\s+/g, ' ')
        .trim()
      if (!title) continue

      const node: OutlineNode = { id: element.id, level, title, element, children: [] }
      while (parents.length && parents[parents.length - 1].level >= level) parents.pop()
      const siblings = parents.length ? parents[parents.length - 1].children : roots
      siblings.push(node)
      parents.push(node)
      found.push(node)
    }
  }

  headings.value = found
  tree.value = roots
  activeIds.value = new Set()
  activeHeadings = []
  headingGeometry = undefined
  currentId.value = ''
  railRange.value = undefined
  isOpen.value = false
  if (panel.value) panel.value.scrollTop = 0
  afterLocationChange()
  void nextTick(invalidateRail)
}

function measureHeadings() {
  const scrollY = window.scrollY
  const offset = getScrollOffset()
  const scrolling = document.scrollingElement
  const limit = scrolling ? Math.max(0, scrolling.scrollHeight - scrolling.clientHeight) : 0
  const positions = headings.value.map(({ id, element }) => {
    const { top, bottom } = element.getBoundingClientRect()
    const padding = Number.parseFloat(getComputedStyle(element).paddingTop) || 0
    return { id, top: top + scrollY, bottom: bottom + scrollY, anchor: Math.max(0, Math.min(limit, top + scrollY - offset + padding)) }
  })
  return { positions, byId: new Map(positions.map((heading) => [heading.id, heading])), offset, limit, viewportEnd: window.innerHeight * .6 }
}

function readingHeadings(scrollY: number) {
  const { positions, byId, offset, limit, viewportEnd } = headingGeometry ??= measureHeadings()
  let hash = ''
  try {
    hash = decodeURIComponent(window.location.hash.slice(1))
  } catch {
    // Malformed fragments do not affect scroll tracking.
  }

  const target = byId.get(hash)
  // Several short-page anchors may clamp to the same reachable scroll position.
  const anchor = target && Math.abs(scrollY - target.anchor) <= 3 ? target : undefined
  const atBottom = limit > 3 && scrollY >= limit - 6
  let nearest = positions[0]
  const visible = new Set<string>()
  for (const heading of positions) {
    if (heading.top <= scrollY + offset + 16) nearest = heading
    if (heading.top >= scrollY + 20 && heading.bottom <= scrollY + viewportEnd) visible.add(heading.id)
  }

  const primary = anchor ?? (atBottom ? positions.at(-1) : nearest)
  if (primary) visible.add(primary.id)
  const active = atBottom
    ? positions.slice(positions.findIndex(({ id }) => visible.has(id))).map(({ id }) => id)
    : positions.flatMap(({ id }) => visible.has(id) ? [id] : [])
  return { active, primary: primary?.id ?? '' }
}

function measureRail() {
  const list = content.value
  if (!list || !panel.value?.clientHeight) return false

  const bounds = list.getBoundingClientRect()
  const path: string[] = []
  const segments = new Map<string, Segment>()
  for (const link of list.querySelectorAll<HTMLAnchorElement>('.article-outline-link')) {
    const id = link.dataset.outlineId
    if (!id) continue
    const row = link.getBoundingClientRect()
    const style = getComputedStyle(link)
    const x = 1 + 10 * Number(link.dataset.depth)
    const top = row.top - bounds.top + Number.parseFloat(style.paddingTop)
    const bottom = row.bottom - bounds.top - Number.parseFloat(style.paddingBottom)

    path.push((segments.size ? 'L' : 'M') + x + ',' + top, 'L' + x + ',' + bottom)
    segments.set(id, { start: top, end: bottom })
  }

  railPath.value = path.join(' ')
  railSegments = segments
  return true
}

function updateRail() {
  railFrame = undefined
  const measured = needsMeasure
  if (measured) {
    if (!measureRail()) return
    needsMeasure = false
  }
  const viewport = panel.value
  if (!viewport) return

  const first = railSegments.get(activeHeadings[0])
  const lastId = activeHeadings.at(-1)
  const last = lastId ? railSegments.get(lastId) : undefined
  if (first && last) {
    if (railRange.value?.start !== first.start || railRange.value.end !== last.end) {
      railRange.value = { start: first.start, end: last.end }
    }
  } else {
    railRange.value = undefined
  }

  const target = railSegments.get(revealHeading || (measured ? currentId.value : ''))
  revealHeading = ''
  if (target) {
    const scroll = viewport.scrollTop
    const height = viewport.clientHeight
    if (target.start < scroll || target.end > scroll + height) {
      viewport.scrollTo({
        top: (target.start + target.end - height) / 2,
        behavior: measured || reducedMotion?.matches ? 'auto' : 'smooth',
      })
    }
  }
}

function updateReading() {
  frame = undefined
  const fromScroll = scrolled
  scrolled = false
  const { active, primary } = readingHeadings(window.scrollY)
  const activeChanged = active.length !== activeHeadings.length || active.some((id, index) => id !== activeHeadings[index])
  const primaryChanged = primary !== currentId.value
  if (activeChanged || primaryChanged) {
    revealHeading = primaryChanged ? primary : active.findLast((id) => !activeIds.value.has(id)) ?? ''
    if (activeChanged) {
      activeHeadings = active
      activeIds.value = new Set(active)
    }
    currentId.value = primary
    scheduleRail()
  }
  if (fromScroll && locationFrame === undefined) scheduleHeadingUrl(primary)
}

function scheduleReading() {
  if (mounted) frame ??= requestAnimationFrame(updateReading)
}

function scheduleRail() {
  if (mounted && (!compact.value || isOpen.value)) railFrame ??= requestAnimationFrame(updateRail)
}

function invalidateReading() {
  headingGeometry = undefined
  scheduleReading()
}

function cancelHeadingUrl() {
  if (headingUrlTimer !== undefined) window.clearTimeout(headingUrlTimer)
  headingUrlTimer = undefined
}

function scheduleHeadingUrl(id: string) {
  if (!id || window.location.hash === '#' + encodeURIComponent(id)) {
    cancelHeadingUrl()
    return
  }
  const remaining = HEADING_URL_INTERVAL - (performance.now() - lastHeadingUrlWrite)
  if (remaining <= 0) {
    cancelHeadingUrl()
    reflectHeading(id)
  } else if (headingUrlTimer === undefined) {
    const path = window.location.pathname
    headingUrlTimer = window.setTimeout(() => {
      headingUrlTimer = undefined
      if (mounted && window.location.pathname === path && locationFrame === undefined) reflectHeading(currentId.value)
    }, remaining)
  }
}

function reflectHeading(id: string) {
  if (!id) return
  const hash = '#' + encodeURIComponent(id)
  if (window.location.hash === hash || document.querySelector('dialog[open]')) return
  const oldURL = window.location.href
  const url = new URL(oldURL)
  url.hash = hash
  window.history.replaceState({ ...window.history.state, scrollPosition: window.scrollY }, '', url)
  lastHeadingUrlWrite = performance.now()
  reflectingScroll = true
  window.dispatchEvent(new HashChangeEvent('hashchange', { oldURL, newURL: url.href }))
  reflectingScroll = false
}

function onDocumentScroll() {
  scrolled = locationFrame === undefined && document.documentElement.style.overflow !== 'hidden'
  scheduleReading()
}

function onDialogClose(event: Event) {
  if (!(event.target instanceof HTMLDialogElement)) return
  afterLocationChange()
}

function afterLocationChange() {
  if (reflectingScroll) return
  cancelHeadingUrl()
  lastHeadingUrlWrite = -Infinity
  scrolled = false
  headingGeometry = undefined
  if (locationFrame !== undefined) cancelAnimationFrame(locationFrame)
  // Let VitePress finish its scheduled anchor scroll before syncing from the viewport.
  locationFrame = requestAnimationFrame(() => {
    locationFrame = requestAnimationFrame(() => { locationFrame = undefined })
  })
  scheduleReading()
}

function invalidateRail() {
  needsMeasure = true
  scheduleRail()
}

function onWindowResize() {
  invalidateReading()
  invalidateRail()
}

function syncViewport() {
  wideScreen.value = Boolean(wideViewport?.matches)
}

function closeOnOutsideClick(event: PointerEvent) {
  if (compact.value && isOpen.value && event.target instanceof Node && !outline.value?.contains(event.target)) {
    isOpen.value = false
  }
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !compact.value || !isOpen.value) return
  isOpen.value = false
  toggle.value?.focus()
}

function onOutlineClick(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-outline-id]') : null
  if (!link?.dataset.outlineId) return
  if (compact.value) isOpen.value = false
  if (event.detail === 0) {
    const heading = document.getElementById(link.dataset.outlineId)
    if (heading && !heading.hasAttribute('tabindex')) {
      heading.tabIndex = -1
      heading.addEventListener('blur', () => heading.removeAttribute('tabindex'), { once: true })
    }
    heading?.focus({ preventScroll: true })
  }
  scheduleReading()
}

watch(article, (element, _, onCleanup) => {
  if (!element) return
  const observer = new ResizeObserver(invalidateReading)
  observer.observe(element)
  if (element.parentElement) observer.observe(element.parentElement)
  onCleanup(() => observer.disconnect())
  invalidateReading()
}, { flush: 'post' })

watch([panel, content], (elements, _, onCleanup) => {
  const observer = new ResizeObserver(invalidateRail)
  for (const element of elements) {
    if (element) observer.observe(element)
  }
  onCleanup(() => observer.disconnect())
  invalidateRail()
}, { flush: 'post' })
watch(compact, () => {
  isOpen.value = false
  invalidateRail()
}, { flush: 'post' })
watch(isOpen, invalidateRail, { flush: 'post' })

onContentUpdated(() => void nextTick(refreshHeadings))
onMounted(() => {
  mounted = true
  reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  wideViewport = window.matchMedia('(min-width: 1280px)')
  wideViewport.addEventListener('change', syncViewport)
  syncViewport()
  window.addEventListener('scroll', onDocumentScroll, { passive: true })
  window.addEventListener('hashchange', afterLocationChange)
  window.addEventListener('popstate', afterLocationChange)
  window.addEventListener('resize', onWindowResize)
  window.addEventListener('keydown', closeOnEscape)
  document.addEventListener('pointerdown', closeOnOutsideClick)
  document.addEventListener('close', onDialogClose, true)
  void nextTick(refreshHeadings)
})
onBeforeUnmount(() => {
  mounted = false
  cancelHeadingUrl()
  wideViewport?.removeEventListener('change', syncViewport)
  window.removeEventListener('scroll', onDocumentScroll)
  window.removeEventListener('hashchange', afterLocationChange)
  window.removeEventListener('popstate', afterLocationChange)
  window.removeEventListener('resize', onWindowResize)
  window.removeEventListener('keydown', closeOnEscape)
  document.removeEventListener('pointerdown', closeOnOutsideClick)
  document.removeEventListener('close', onDialogClose, true)
  if (frame !== undefined) cancelAnimationFrame(frame)
  if (railFrame !== undefined) cancelAnimationFrame(railFrame)
  if (locationFrame !== undefined) cancelAnimationFrame(locationFrame)
})
</script>

<template>
  <Teleport v-if="tree.length" :to="desktopTarget ?? undefined" :disabled="compact">
    <nav ref="outline" class="article-outline" :class="{ 'article-outline--compact': compact }" :aria-label="label">
      <button
        v-if="compact"
        ref="toggle"
        class="article-outline-toggle"
        type="button"
        :aria-expanded="isOpen"
        aria-controls="article-outline-sections"
        @click="isOpen = !isOpen"
      >
        <span class="article-outline-toggle-label">{{ label }}</span>
        <span class="article-outline-chevron" aria-hidden="true" />
        <span class="article-outline-current">{{ currentTitle }}</span>
      </button>
      <p v-else class="article-outline-title" aria-hidden="true">
        <span class="article-outline-title-icon" />
        {{ label }}
      </p>
      <div v-show="!compact || isOpen" id="article-outline-sections" class="article-outline-frame">
        <div class="article-outline-viewport">
          <div ref="panel" class="article-outline-panel" @click="onOutlineClick">
            <div ref="content" class="article-outline-content">
              <svg class="article-outline-rail" aria-hidden="true" focusable="false">
                <path :d="railPath" />
              </svg>
              <svg v-if="railClip" class="article-outline-rail article-outline-rail-active" :style="railClip" aria-hidden="true" focusable="false">
                <path :d="railPath" />
              </svg>
              <ArticleOutlineList :nodes="tree" :current-id="currentId" :active-ids="activeIds" :last-id="lastId" />
            </div>
          </div>
        </div>
      </div>
    </nav>
  </Teleport>
</template>
