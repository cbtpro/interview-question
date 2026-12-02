<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'

const props = defineProps({
  topics: { type: Array, required: true },
  selected: { type: Number, default: null },
})
const emit = defineEmits(['select'])
const hintId = useId()
const stage = ref(null)
const listMode = ref(false)
const paused = ref(false)
const keyboardIndex = ref(0)
const dragging = ref(false)
const projectedLayout = ref(false)

const goldenAngle = Math.PI * (3 - Math.sqrt(5))
const words = computed(() => {
  const ranked = props.topics.map(({ name, articles }, index) => ({ name, index, count: articles.length }))
    .sort((a, b) => b.count - a.count || a.index - b.index)
  const largest = ranked[0]?.count || 1
  // Interleave three depth bands to spread frequent tags across the sphere.
  const depthSlots = [0, 1, 2].map(band => Math.ceil(ranked.length * band / 3))
  return ranked.map((word, rank) => {
    const slot = depthSlots[rank % 3]++
    const z = 1 - 2 * (slot + .5) / ranked.length
    const radius = Math.sqrt(1 - z * z)
    const angle = goldenAngle * slot - Math.PI / 3
    return { ...word, x: radius * Math.cos(angle), y: radius * Math.sin(angle), z,
      weight: Math.sqrt(word.count / largest) }
  })
})

let yaw = .1
let pitch = -.12
let frame = 0
let lastTick = 0
let onScreen = false
let focused = false
let pointer = null
let suppressClick = false
let size = 0
let labels = []
let resizeObserver
let visibilityObserver
let motionQuery
let mounted = false

function draw() {
  if (!size || listMode.value) return
  const cy = Math.cos(yaw), sy = Math.sin(yaw)
  const cp = Math.cos(pitch), sp = Math.sin(pitch)
  const radius = size * .40
  const projected = labels.map(label => {
    const { x, y, z } = label.word
    const rotatedZ = z * cy - x * sy
    const depth = rotatedZ * cp + y * sp
    const scale = .81 + .20 * depth
    const perspective = 3.4 / (3.4 - depth)
    const limit = Math.max(0, (size - label.width * scale) / 2 - 3)
    const dx = Math.max(-limit, Math.min(limit, (x * cy + z * sy) * radius * perspective))
    const dy = (y * cp - rotatedZ * sp) * radius * perspective
    return { label, dx, dy, depth, scale, halfW: label.width * scale / 2, halfH: label.height * scale / 2 }
  }).sort((a, b) => b.depth - a.depth)

  // Front labels get first pick of space. The back hemisphere only shows through gaps.
  const visible = []
  for (const point of projected) {
    const { label, dx, dy, scale, depth, halfW, halfH } = point
    const covered = visible.some(other =>
      Math.abs(other.dx - dx) < other.halfW + halfW + 1 &&
      Math.abs(other.dy - dy) < (other.halfH + halfH) * .84)
    const style = label.node.style
    style.transform = `translate(-50%, -50%) translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${scale.toFixed(3)})`
    style.opacity = covered ? '0' : (.23 + .77 * ((depth + 1) / 2) ** 1.45).toFixed(2)
    style.pointerEvents = covered ? 'none' : 'auto'
    style.zIndex = String(100 + Math.round(depth * 90))
    if (!covered) visible.push(point)
  }
}

function measure() {
  if (!stage.value || listMode.value) return
  projectedLayout.value = true
  size = stage.value.clientWidth
  labels = Array.from(stage.value.querySelectorAll('.word'), (node, i) => ({
    node, word: words.value[i], width: node.offsetWidth, height: node.offsetHeight,
  }))
  draw()
}

function run() {
  cancelAnimationFrame(frame)
  lastTick = 0
  if (!mounted || !onScreen || document.hidden || paused.value || focused ||
      pointer || listMode.value || labels.length < 2) return
  function tick(now) {
    if (!lastTick) lastTick = now
    const elapsed = now - lastTick
    if (elapsed >= 1000 / 24) {
      yaw += Math.min(elapsed, 90) * .00011
      lastTick = now
      draw()
    }
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
}

function motionChanged() {
  paused.value = motionQuery.matches
  run()
}

onMounted(() => {
  mounted = true
  motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  motionChanged()
  motionQuery.addEventListener('change', motionChanged)
  resizeObserver = new ResizeObserver(measure)
  visibilityObserver = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; run() })
  observeStage()
  document.addEventListener('visibilitychange', run)
})

function observeStage() {
  resizeObserver.disconnect()
  visibilityObserver.disconnect()
  if (stage.value) {
    resizeObserver.observe(stage.value)
    visibilityObserver.observe(stage.value)
  }
  measure()
  run()
}

watch([words, listMode], () => { if (mounted) observeStage() }, { flush: 'post' })

onBeforeUnmount(() => {
  mounted = false
  cancelAnimationFrame(frame)
  resizeObserver?.disconnect()
  visibilityObserver?.disconnect()
  motionQuery?.removeEventListener('change', motionChanged)
  document.removeEventListener('visibilitychange', run)
})

function startDrag(event) {
  if (listMode.value || pointer || !event.isPrimary || event.button !== 0) return
  pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch }
  suppressClick = false
  run()
}

function moveDrag(event) {
  if (event.pointerId !== pointer?.id) return
  const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y
  if (!dragging.value && Math.hypot(dx, dy) < 5) return
  if (!dragging.value) stage.value.setPointerCapture(event.pointerId)
  dragging.value = true
  suppressClick = true
  yaw = pointer.yaw + dx * 3.4 / Math.max(size, 1)
  pitch = pointer.pitch - dy * 3.4 / Math.max(size, 1)
  draw()
}

function endDrag(event) {
  if (event.pointerId !== pointer?.id) return
  pointer = null
  dragging.value = false
  if (stage.value?.hasPointerCapture(event.pointerId)) stage.value.releasePointerCapture(event.pointerId)
  run()
}

function choose(event, word) {
  if (event.detail && suppressClick) return
  emit('select', word.index)
}

function reveal(i) {
  const word = words.value[i]
  if (!word || listMode.value) return
  yaw = -Math.atan2(word.x, word.z)
  pitch = Math.asin(word.y)
  draw()
}

function focusWord(event, i) {
  keyboardIndex.value = i
  focused = event.target.matches(':focus-visible') && !listMode.value
  if (focused) reveal(i)
  run()
}

async function navigate(event, i) {
  if (listMode.value) return
  const steps = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
  const step = steps[event.key]
  if (!step && event.key !== 'Home' && event.key !== 'End') return
  event.preventDefault()
  const last = words.value.length - 1
  keyboardIndex.value = event.key === 'Home' ? 0 : event.key === 'End' ? last : (i + step + last + 1) % (last + 1)
  await nextTick()
  labels[keyboardIndex.value]?.node.focus({ preventScroll: true })
}

function toggleMode() {
  suppressClick = false
  listMode.value = !listMode.value
}
</script>

<template>
  <section class="tag-cloud" aria-label="标签筛选">
    <div v-if="words.length" class="cloud-actions">
      <button v-if="!listMode" type="button" :aria-label="paused ? '开始自动旋转' : '暂停自动旋转'"
        :title="paused ? '开始自动旋转' : '暂停自动旋转'" @click="paused = !paused; run()">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path v-if="paused" d="m7 4 8 6-8 6z" /><path v-else d="M7 5v10m6-10v10" /></svg>
      </button>
      <button type="button" :aria-label="listMode ? '切换到球形词云' : '查看标签列表'"
        :title="listMode ? '切换到球形词云' : '查看标签列表'" @click="toggleMode">
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <g v-if="listMode"><circle cx="10" cy="10" r="7" /><ellipse cx="10" cy="10" rx="3.2" ry="7" /><path d="M3 10h14" /></g>
          <path v-else d="M7 5h10M7 10h10M7 15h10M3 5h.1M3 10h.1M3 15h.1" />
        </svg>
      </button>
    </div>
    <p v-if="!words.length" class="hint">暂无标签。</p>
    <template v-else>
      <div ref="stage" class="stage" :class="{ list: listMode, dragging, projected: projectedLayout }"
        role="group" :aria-label="listMode ? '标签列表' : '球形词云'" :aria-describedby="listMode ? undefined : hintId"
        @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="endDrag"
        @pointercancel="endDrag" @lostpointercapture="$event.target === stage && endDrag($event)" @pointerleave="!dragging && endDrag($event)">
        <button v-for="(word, i) in words" :key="word.name" type="button" class="word"
          :class="{ prominent: word.weight > .55 }"
          :style="{ '--font': (.76 + word.weight * .53).toFixed(2) + 'rem', '--weight': Math.round(480 + word.weight * 230),
                    '--x': (40 * word.x).toFixed(2) + '%', '--y': (40 * word.y).toFixed(2) + '%' }"
          :tabindex="listMode || i === keyboardIndex ? 0 : -1"
          :aria-label="word.name + '，' + word.count + ' 篇文章'" :aria-pressed="selected === word.index"
          :title="word.name + ' · ' + word.count + ' 篇'"
          @click="choose($event, word)" @focus="focusWord($event, i)"
          @blur="focused = false; run()" @keydown="navigate($event, i)">
          {{ word.name }}
        </button>
      </div>
      <span v-if="!listMode" :id="hintId" class="visually-hidden">方向键切换标签，回车筛选文章。</span>
    </template>
  </section>
</template>

<style scoped>
.tag-cloud {
  --accent: var(--graph-accent, var(--vp-c-brand-1));
  min-width: 0;
  padding: 13px 15px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 18px;
  background: var(--graph-panel, var(--vp-c-bg));
}
.cloud-actions { display: flex; justify-content: flex-end; gap: 3px; }
.cloud-actions button {
  display: grid; place-items: center; width: 32px; height: 32px;
  border-radius: 7px; color: var(--vp-c-text-2);
}
.cloud-actions button:hover, .cloud-actions button:focus-visible { color: var(--accent); background: var(--vp-c-default-soft); }
.cloud-actions svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round; }
.stage {
  position: relative; isolation: isolate; width: 100%; max-width: 370px; aspect-ratio: 1; margin: 0 auto;
  user-select: none; -webkit-user-select: none; cursor: grab; touch-action: none;
}
.stage.dragging, .stage.dragging .word { cursor: grabbing; }
.stage:not(.list)::before {
  position: absolute; inset: 8%; content: ''; pointer-events: none; border-radius: 50%;
  background: radial-gradient(ellipse at 35% 29%, transparent 38%, color-mix(in srgb, var(--accent) 5%, transparent) 77%, color-mix(in srgb, var(--accent) 11%, transparent) 94%);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 9%, transparent);
}
.word {
  position: absolute; top: calc(50% + var(--y)); left: calc(50% + var(--x));
  transform: translate(-50%, -50%); width: max-content; max-width: 100%;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 2px 4px;
  border-radius: 5px; color: var(--vp-c-text-1);
  font-size: var(--font); font-weight: var(--weight); line-height: 1.25;
}
.projected .word { top: 50%; left: 50%; }
.word.prominent { color: var(--accent); }
.word:is(:hover, :focus-visible, [aria-pressed='true']) {
  color: var(--accent); background: var(--graph-accent-soft, var(--vp-c-brand-soft));
}
.word[aria-pressed='true'] { box-shadow: inset 0 0 0 1px currentColor; }
.hint { margin: 2px 0 0; color: var(--vp-c-text-2); font-size: .76rem; line-height: 1.5; }
.stage.list {
  display: flex; flex-wrap: wrap; align-content: flex-start; align-items: baseline; gap: 3px 5px;
  aspect-ratio: auto; max-width: none; margin-block: 10px; cursor: auto; touch-action: pan-y;
}
.list .word {
  position: static; transform: none !important; opacity: 1 !important; pointer-events: auto !important;
  font-size: .83rem; min-height: 28px; padding-inline: 6px; background-color: var(--vp-c-default-soft);
}
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
@media (pointer: coarse) { .cloud-actions button { width: 38px; height: 38px; } }
</style>
