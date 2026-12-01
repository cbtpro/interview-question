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
const label = computed(() => {
  const value = config.value
  return value && typeof value === 'object' && !Array.isArray(value) && value.label ? value.label : '本页目录'
})

const article = shallowRef<HTMLElement | null>(null)
const tree = shallowRef<OutlineNode[]>([])
const activeId = ref('')
const outline = ref<HTMLElement | null>(null)
const toggle = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLDivElement | null>(null)
const content = ref<HTMLDivElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const desktopTarget = shallowRef<HTMLElement | null>(null)
const wideScreen = ref(false)
const isOpen = ref(false)
const compact = computed(() => !wideScreen.value || !desktopTarget.value)
const activeTitle = computed(() => headings.find(({ id }) => id === activeId.value)?.title ?? tree.value[0]?.title ?? '')

let headings: OutlineNode[] = []
let links = new Map<string, HTMLAnchorElement>()
let segments = new Map<string, Segment>()
let track: Path2D | undefined
let trackLength = 0
let animation: { from: Segment; to: Segment; started: number } | undefined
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

  headings = found
  tree.value = roots
  activeId.value = ''
  isOpen.value = false
  if (panel.value) panel.value.scrollTop = 0
  void nextTick(invalidateRail)
}

function currentHeading() {
  const offset = getScrollOffset()
  const scrolling = document.scrollingElement
  const limit = scrolling ? Math.max(0, scrolling.scrollHeight - scrolling.clientHeight) : 0
  const scrollTop = window.scrollY
  let hash = ''
  try {
    hash = decodeURIComponent(window.location.hash.slice(1))
  } catch {
    // A malformed fragment must not disable scroll tracking.
  }

  const target = headings.find(({ id }) => id === hash)
  if (target) {
    const padding = Number.parseFloat(getComputedStyle(target.element).paddingTop) || 0
    const desired = scrollTop + target.element.getBoundingClientRect().top - offset + padding
    // Near the end of a short article several headings can share one reachable scroll position.
    const reachable = Math.min(limit, Math.max(0, desired))
    if (Math.abs(scrollTop - reachable) <= 3) return target.id
  }
  if (limit > 3 && scrollTop >= limit - 3) return headings[headings.length - 1]?.id ?? ''

  let current = headings[0]?.id ?? ''
  for (const heading of headings) {
    if (heading.element.getBoundingClientRect().top > offset + 4) break
    current = heading.id
  }
  return current
}

function measureRail() {
  const list = content.value
  if (!list) return

  const bounds = list.getBoundingClientRect()
  const nextTrack = new Path2D()
  const nextSegments = new Map<string, Segment>()
  const nextLinks = new Map<string, HTMLAnchorElement>()
  let previousX = 0
  let previousY = 0
  let length = 0

  for (const link of list.querySelectorAll<HTMLAnchorElement>('.article-outline-link')) {
    const id = link.dataset.outlineId
    if (!id) continue
    const row = link.getBoundingClientRect()
    const x = row.left - bounds.left + 7
    const top = row.top - bounds.top + 2
    const bottom = row.bottom - bounds.top - 2

    if (nextLinks.size) {
      // Turn between rows so the depth change stays clear of the link text.
      const transitionY = (previousY + top) / 2
      nextTrack.lineTo(previousX, transitionY)
      nextTrack.lineTo(x, transitionY)
      nextTrack.lineTo(x, top)
      length += top - previousY + Math.abs(x - previousX)
    } else {
      nextTrack.moveTo(x, top)
    }

    const start = length
    nextTrack.lineTo(x, bottom)
    length += bottom - top
    nextLinks.set(id, link)
    nextSegments.set(id, { start, end: length })
    previousX = x
    previousY = bottom
  }

  track = nextTrack
  trackLength = length
  links = nextLinks
  segments = nextSegments
  animation = undefined
}

function activeSegment(now: number): Segment | undefined {
  if (!animation) return segments.get(activeId.value)
  const { from, to, started } = animation
  const progress = Math.min(1, (now - started) / 150)
  const position = 1 - (1 - progress) ** 3
  if (progress === 1) animation = undefined
  return {
    start: from.start + (to.start - from.start) * position,
    end: from.end + (to.end - from.end) * position,
  }
}

function reveal(id: string) {
  const viewport = panel.value
  const link = links.get(id)
  if (!viewport || !link) return

  const view = viewport.getBoundingClientRect()
  const item = link.getBoundingClientRect()
  if (item.top >= view.top && item.bottom <= view.bottom) return

  viewport.scrollBy({
    top: (item.top + item.bottom - view.top - view.bottom) / 2,
    behavior: reducedMotion?.matches ? 'auto' : 'smooth',
  })
}

function paintRail(segment: Segment | undefined) {
  const surface = canvas.value
  const viewport = panel.value
  if (!surface || !viewport || !track || !trackLength) return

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
  ctx.setLineDash([])
  ctx.lineWidth = 1
  ctx.lineJoin = 'round'
  ctx.strokeStyle = colors.getPropertyValue('--vp-c-divider').trim()
  ctx.stroke(track)

  if (!segment || segment.end <= segment.start) return
  ctx.lineWidth = 2
  ctx.lineCap = 'round'
  ctx.strokeStyle = colors.color
  ctx.setLineDash([segment.end - segment.start, trackLength])
  ctx.lineDashOffset = -segment.start
  ctx.stroke(track)
}

function update(now: number) {
  frame = undefined
  const visible = Boolean(panel.value?.clientHeight)
  if (visible && needsMeasure) {
    measureRail()
    needsMeasure = false
    reveal(activeId.value)
  }

  const id = currentHeading()
  if (id !== activeId.value) {
    const from = visible ? activeSegment(now) : undefined
    const to = visible ? segments.get(id) : undefined
    activeId.value = id
    animation = from && to && !reducedMotion?.matches ? { from, to, started: now } : undefined
    if (visible) reveal(id)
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
        <span class="article-outline-current">{{ activeTitle }}</span>
        <span class="article-outline-chevron" aria-hidden="true" />
      </button>
      <div v-else class="article-outline-title" role="heading" aria-level="2">{{ label }}</div>
      <div v-show="!compact || isOpen" id="article-outline-sections" class="article-outline-frame">
        <div ref="panel" class="article-outline-panel" @scroll.passive="scheduleUpdate" @click="onOutlineClick">
          <div ref="content">
            <ArticleOutlineList :nodes="tree" :active-id="activeId" />
          </div>
        </div>
        <canvas ref="canvas" class="article-outline-rail" aria-hidden="true" />
      </div>
    </nav>
  </Teleport>
</template>
