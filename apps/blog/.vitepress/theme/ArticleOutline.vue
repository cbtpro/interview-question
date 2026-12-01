<script setup lang="ts">
import { getScrollOffset, onContentUpdated, useData } from 'vitepress'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import ArticleOutlineList, { type OutlineNode } from './ArticleOutlineList.vue'

type HeadingRange = number | [number, number] | 'deep' | false
type OutlineConfig = HeadingRange | { level?: HeadingRange; label?: string }
type Segment = { start: number; end: number }

const { frontmatter, isDark } = useData()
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
const canvas = ref<HTMLCanvasElement | null>(null)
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

let links = new Map<string, HTMLAnchorElement>()
let segments = new Map<string, Segment>()
let track: Path2D | undefined
let activeRange: Segment | undefined
let animation: { from: Segment; to: Segment; started: number } | undefined
const visibleHeadings = new Set<Element>()
let headingObserver: IntersectionObserver | undefined
let reducedMotion: MediaQueryList | undefined
let wideViewport: MediaQueryList | undefined
let frame: number | undefined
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
  currentId.value = ''
  activeRange = undefined
  visibleHeadings.clear()
  headingObserver?.disconnect()
  headingObserver = new IntersectionObserver((entries, observer) => {
    if (observer !== headingObserver) return
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visibleHeadings.add(target)
      else visibleHeadings.delete(target)
    }
    scheduleUpdate()
  }, { rootMargin: '-20px 0px -40% 0px', threshold: 1 })
  for (const { element } of found) headingObserver.observe(element)
  isOpen.value = false
  if (panel.value) panel.value.scrollTop = 0
  void nextTick(invalidateRail)
}

function alignedHeading(limit: number, offset: number) {
  const scrollTop = window.scrollY
  let hash = ''
  try {
    hash = decodeURIComponent(window.location.hash.slice(1))
  } catch {
    // A malformed fragment must not disable scroll tracking.
  }

  const target = headings.value.find(({ id }) => id === hash)
  if (target) {
    const padding = Number.parseFloat(getComputedStyle(target.element).paddingTop) || 0
    const desired = scrollTop + target.element.getBoundingClientRect().top - offset + padding
    // Near the end of a short article several headings can share one reachable scroll position.
    const reachable = Math.min(limit, Math.max(0, desired))
    if (Math.abs(scrollTop - reachable) <= 3) return target
  }
}

function readingHeadings(anchor: OutlineNode | undefined, atBottom: boolean, offset: number) {
  const items = headings.value
  const observed = items.filter(({ element }) => visibleHeadings.has(element))
  if (atBottom) {
    const first = items.findIndex((heading) => heading === anchor || visibleHeadings.has(heading.element))
    if (first >= 0) return items.slice(first)
    const previous = items.findIndex(({ id }) => activeIds.value.has(id))
    return items.slice(previous < 0 ? -1 : previous)
  }
  if (observed.length) return observed
  if (anchor) return [anchor]
  const previous = items.filter(({ id }) => activeIds.value.has(id))
  if (previous.length || !items.length) return previous

  let nearest = items[0]
  for (const heading of items) {
    if (heading.element.getBoundingClientRect().top > offset + 4) break
    nearest = heading
  }
  return [nearest]
}

function measureRail() {
  const list = content.value
  if (!list) return

  const bounds = list.getBoundingClientRect()
  const nextTrack = new Path2D()
  const nextSegments = new Map<string, Segment>()
  const nextLinks = new Map<string, HTMLAnchorElement>()
  for (const link of list.querySelectorAll<HTMLAnchorElement>('.article-outline-link')) {
    const id = link.dataset.outlineId
    if (!id) continue
    const row = link.getBoundingClientRect()
    const style = getComputedStyle(link)
    const x = 1 + 10 * Number(link.dataset.depth)
    const top = row.top - bounds.top + Number.parseFloat(style.paddingTop)
    const bottom = row.bottom - bounds.top - Number.parseFloat(style.paddingBottom)

    if (nextLinks.size) nextTrack.lineTo(x, top)
    else nextTrack.moveTo(x, top)
    nextTrack.lineTo(x, bottom)
    nextLinks.set(id, link)
    nextSegments.set(id, { start: top, end: bottom })
  }

  track = nextTrack
  links = nextLinks
  segments = nextSegments
  animation = undefined
}

function activeSegment(now: number): Segment | undefined {
  if (!animation) return activeRange
  const { from, to, started } = animation
  const progress = Math.min(1, (now - started) / 150)
  if (progress === 1) {
    animation = undefined
    return to
  }

  // Solve the time coordinate of cubic-bezier(.4, 0, .2, 1).
  let low = 0
  let high = 1
  for (let step = 0; step < 12; step++) {
    const t = (low + high) / 2
    const x = 1.2 * (1 - t) ** 2 * t + 0.6 * (1 - t) * t ** 2 + t ** 3
    if (x < progress) low = t
    else high = t
  }
  const t = (low + high) / 2
  const position = t ** 2 * (3 - 2 * t)
  return {
    start: from.start + (to.start - from.start) * position,
    end: from.end + (to.end - from.end) * position,
  }
}

function reveal(id: string, measured: boolean) {
  const viewport = panel.value
  const link = links.get(id)
  if (!viewport || !link) return

  const view = viewport.getBoundingClientRect()
  const item = link.getBoundingClientRect()
  viewport.scrollBy({
    top: (item.top + item.bottom - view.top - view.bottom) / 2,
    behavior: measured || reducedMotion?.matches ? 'auto' : 'smooth',
  })
}

function paintRail(segment: Segment | undefined) {
  const surface = canvas.value
  const viewport = panel.value
  if (!surface || !viewport || !track) return

  const scale = Math.min(2, window.devicePixelRatio || 1)
  const width = Math.round(viewport.clientWidth * scale)
  const height = Math.round(viewport.clientHeight * scale)
  if (surface.width !== width) surface.width = width
  if (surface.height !== height) surface.height = height
  const ctx = surface.getContext('2d')
  if (!ctx) return

  const colors = getComputedStyle(surface)
  ctx.resetTransform()
  ctx.clearRect(0, 0, surface.width, surface.height)
  ctx.setTransform(scale, 0, 0, scale, 0, -viewport.scrollTop * scale)
  ctx.lineWidth = 1
  ctx.strokeStyle = colors.getPropertyValue('--article-outline-track').trim()
  ctx.stroke(track)

  if (!segment || segment.end <= segment.start) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, segment.start, viewport.clientWidth, segment.end - segment.start)
  ctx.clip()
  ctx.strokeStyle = colors.color
  ctx.stroke(track)
  ctx.restore()
}

function update(now: number) {
  frame = undefined
  const visible = Boolean(panel.value?.clientHeight)
  const measured = visible && needsMeasure
  if (measured) {
    measureRail()
    needsMeasure = false
  }

  const scrolling = document.scrollingElement
  const limit = scrolling ? Math.max(0, scrolling.scrollHeight - scrolling.clientHeight) : 0
  const offset = getScrollOffset()
  const anchor = alignedHeading(limit, offset)
  const active = readingHeadings(anchor, limit > 3 && window.scrollY >= limit - 6, offset)
  const first = active[0]
  const last = active.at(-1)
  const primary = (anchor ?? last)?.id ?? ''
  const entering = active.filter(({ id }) => !activeIds.value.has(id))
  const revealId = entering.at(-1)?.id ?? (measured || primary !== currentId.value ? primary : undefined)
  if (entering.length || active.length !== activeIds.value.size) {
    activeIds.value = new Set(active.map(({ id }) => id))
  }
  currentId.value = primary

  if (visible && first && last) {
    const start = segments.get(first.id)?.start
    const end = segments.get(last.id)?.end
    if (start !== undefined && end !== undefined && (activeRange?.start !== start || activeRange.end !== end)) {
      const from = activeSegment(now)
      activeRange = { start, end }
      animation = from && !measured && !reducedMotion?.matches ? { from, to: activeRange, started: now } : undefined
    }
    if (revealId) reveal(revealId, measured)
  }

  if (!visible) return
  paintRail(activeSegment(now))
  if (animation) scheduleUpdate()
}

function scheduleUpdate() {
  if (mounted) frame ??= requestAnimationFrame(update)
}

function invalidateRail() {
  needsMeasure = true
  scheduleUpdate()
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
  if (!compact.value || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[data-outline-id]') : null
  if (!link?.dataset.outlineId) return
  isOpen.value = false
  if (event.detail === 0) document.getElementById(link.dataset.outlineId)?.focus({ preventScroll: true })
}

watch([article, panel, content], (elements, _, onCleanup) => {
  const observer = new ResizeObserver(invalidateRail)
  for (const element of elements) {
    if (element) observer.observe(element)
  }
  onCleanup(() => observer.disconnect())
  invalidateRail()
}, { flush: 'post' })
watch(isDark, scheduleUpdate, { flush: 'post' })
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
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('hashchange', scheduleUpdate)
  window.addEventListener('resize', invalidateRail)
  window.addEventListener('keydown', closeOnEscape)
  document.addEventListener('pointerdown', closeOnOutsideClick)
  void nextTick(refreshHeadings)
})
onBeforeUnmount(() => {
  mounted = false
  headingObserver?.disconnect()
  wideViewport?.removeEventListener('change', syncViewport)
  window.removeEventListener('scroll', scheduleUpdate)
  window.removeEventListener('hashchange', scheduleUpdate)
  window.removeEventListener('resize', invalidateRail)
  window.removeEventListener('keydown', closeOnEscape)
  document.removeEventListener('pointerdown', closeOnOutsideClick)
  if (frame !== undefined) cancelAnimationFrame(frame)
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
          <div ref="panel" class="article-outline-panel" @scroll.passive="scheduleUpdate" @click="onOutlineClick">
            <div ref="content">
              <ArticleOutlineList :nodes="tree" :current-id="currentId" :active-ids="activeIds" :last-id="lastId" />
            </div>
          </div>
          <canvas ref="canvas" class="article-outline-rail" aria-hidden="true" />
        </div>
      </div>
    </nav>
  </Teleport>
</template>
