<script setup>
import { computed, nextTick, ref, watch, watchPostEffect } from 'vue'

const props = defineProps({
  bottle: { type: Number, default: null },
  placing: { type: Number, default: null },
  placementProgress: { type: Number, default: 0 },
  poisonIds: { type: Array, default: () => [] },
  members: { type: Set, default: null },
  candidates: { type: Set, default: null },
})
const emit = defineEmits(['select'])

const trayCount = 10
const perTray = 100
const columns = 10
const trayStarts = Array.from({ length: trayCount }, (_, index) => index * perTray)
// Project the 10 × 10 well centers in the same plane as the precomputed Anatomy tray.
const wells = Array.from({ length: perTray }, (_, index) => {
  const row = Math.floor(index / columns)
  const column = index % columns
  return {
    index,
    x: +(28 + 24.9962 * column - 1.11695 * row).toFixed(2),
    y: +(27 + .18439 * column + 27.04345 * row).toFixed(2),
  }
})
const rack = ref(null)
const openStart = ref(null)
const focused = ref(0)
const visibleTrays = computed(() => openStart.value === null ? trayStarts : [openStart.value])
const padded = n => String(n).padStart(3, '0')
const range = start => padded(start) + '–' + padded(start + perTray - 1)
const toxic = computed(() => new Set(props.poisonIds))
const placingTray = computed(() => props.placing === null ? null : Math.floor(props.placing / perTray) * perTray)
const placingWell = computed(() => props.placing === null ? null : wells[props.placing % perTray])
const placementMarkers = ref([])
// Only the flying marker moves between placements. The hundred bottle instances in each tray stay cached.
watchPostEffect(() => {
  const marker = placementMarkers.value[0]
  if (!marker || !placingWell.value) return
  const progress = Math.min(1, Math.max(0, props.placementProgress))
  const distance = (1 - progress) ** 2
  const side = placingWell.value.index % columns < 5 ? 1 : -1
  marker.style.setProperty('--fly-x', side * 21 * distance + 'px')
  marker.style.setProperty('--fly-y', -11 * distance + 'px')
  marker.style.setProperty('--fly-scale', String(1 + 1.25 * distance))
})
function classes(id) {
  return {
    'in-group': props.members?.has(id),
    poisoned: toxic.value.has(id),
    excluded: props.candidates !== null && !props.candidates.has(id),
    selected: id === props.bottle,
  }
}

function focusBottle(id) {
  focused.value = id
  nextTick(() => rack.value?.querySelector(`[data-bottle="${id}"]`)?.focus())
}
function openTray(start) {
  openStart.value = start
  const id = props.bottle
  focusBottle(id !== null && id >= start && id < start + perTray ? id : start)
}
function closeTray() {
  const start = openStart.value
  openStart.value = null
  nextTick(() => rack.value?.querySelector(`[data-tray-button="${start}"]`)?.focus())
}
function moveFocus(event, id) {
  const step = { ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -1, ArrowRight: 1 }[event.key]
  if (step === undefined) return
  event.preventDefault()
  focusBottle(Math.max(openStart.value, Math.min(openStart.value + perTray - 1, id + step)))
}
watch(() => props.bottle, id => {
  if (id !== null && openStart.value !== null) {
    openStart.value = Math.floor(id / perTray) * perTray
    focused.value = id
  }
})
</script>

<template>
  <section ref="rack" class="bottle-rack" aria-label="1000 瓶药水" @keydown.esc="openStart !== null && closeTray()">
    <svg width="0" height="0" aria-hidden="true" class="rack-parts">
      <defs>
        <linearGradient id="rack-glass-sheen">
          <stop stop-color="white" stop-opacity=".25"/><stop offset=".24" stop-color="white" stop-opacity=".72"/>
          <stop offset=".5" stop-color="white" stop-opacity=".08"/><stop offset="1" stop-color="#253f45" stop-opacity=".23"/>
        </linearGradient>
        <linearGradient id="rack-lid-metal">
          <stop stop-color="#617879"/><stop offset=".3" stop-color="#c4d3cc"/><stop offset=".65" stop-color="#94a9a4"/><stop offset="1" stop-color="#526869"/>
        </linearGradient>
        <g id="rack-foot">
          <rect width="21" height="6" rx="2" fill="#384647"/>
          <path d="M2 2h17" stroke="#697c78" stroke-width=".7"/>
        </g>
        <g id="rack-fastener">
          <ellipse rx="1.7" ry="1" fill="#79908d"/>
          <path d="m-1 .4 2-.8" stroke="#3d5555" stroke-width=".45"/>
        </g>
        <g id="rack-plate">
          <use href="#rack-foot" x="16" y="285"/><use href="#rack-foot" x="224" y="287"/>
          <!-- Beveled carrier and inset seam projected with Anatomy slabOf and planOutline. -->
          <path d="M5.5 280.4L16.6 13L17.6 11.5L20.2 10.4L23.7 10.1L259.7 11.8L263.1 12.2L265.7 13.3L266.5 14.8L266.5 21.2L255.5 288.6L254.5 290.1L251.9 291.2L248.4 291.5L12.4 289.8L8.9 289.4L6.4 288.3L5.5 286.8Z" fill="var(--tray-side)"/>
          <path d="M259.7 11.8L263.1 12.2L265.7 13.3L266.5 14.8L255.5 282.3L254.5 283.8L251.9 284.8L248.4 285.2L12.4 283.5L8.9 283L6.4 281.9L5.5 280.4L16.6 13L17.6 11.5L20.2 10.4L23.7 10.1Z" fill="var(--tray-top)"/>
          <path d="M259.6 13.1L261.6 13.3L263 13.9L263.5 14.8L252.5 282.3L251.9 283.1L250.4 283.7L248.4 283.9L12.5 282.2L10.5 281.9L9 281.3L8.5 280.5L19.6 13L20.1 12.1L21.6 11.5L23.6 11.3Z" fill="none" stroke="var(--tray-rim)" stroke-width=".8"/>
          <path d="M266.5 14.8L255.5 282.3L254.5 283.8L251.9 284.8L248.4 285.2L12.4 283.5L8.9 283L6.4 281.9L5.5 280.4" fill="none" stroke="var(--tray-edge)" stroke-width=".9"/>
          <use href="#rack-fastener" x="21" y="13"/><use href="#rack-fastener" x="260" y="15"/>
          <use href="#rack-fastener" x="11" y="279"/><use href="#rack-fastener" x="250" y="281"/>
        </g>
        <path id="rack-vial-body" d="M-2.5 1.3L-4.9 -0.1L-4.9 -7.1L-4.1 -8.4L-2.4 -9.7L-2.6 -9.3L-2.7 -10.9L-2.4 -11.4L-0.7 -12L1.6 -11.8L2.6 -11.2L2.6 -9.3L2.4 -9.7L4.1 -8.4L4.9 -7.1L4.9 -0.1L2.9 1.2L1.4 1.6L-0.6 1.7L-2.5 1.3Z"/>
        <g id="rack-vial">
          <ellipse cy=".4" rx="7" ry="2.9" fill="var(--well)"/>
          <ellipse rx="5.7" ry="2.3" fill="#687c79"/>
          <use href="#rack-vial-body" fill="currentColor" stroke="var(--vial-edge)" stroke-width=".8"/>
          <use href="#rack-vial-body" fill="url(#rack-glass-sheen)"/>
          <path d="M-4.5-4q4.5 2 9 0v3.6q-4.5 2.7-9 0Z" fill="currentColor"/>
          <ellipse cy="-4" rx="4.5" ry="1.35" fill="currentColor"/>
          <path d="M-3.1-7v4" stroke="white" opacity=".75" stroke-width=".85" stroke-linecap="round"/>
          <path d="M-3.5 -13.2L-3.3 -13.6L-2.8 -14L-2 -14.4L-1 -14.6L0.1 -14.6L1.1 -14.5L2.1 -14.3L2.9 -14L3.3 -13.6L3.5 -13.1L3.5 -10.4L3.3 -9.9L2.8 -9.5L2 -9.2L1 -9L-0.1 -8.9L-1.1 -9L-2.1 -9.2L-2.9 -9.6L-3.3 -10L-3.5 -10.4Z" fill="url(#rack-lid-metal)" stroke="#536b6b" stroke-width=".55"/>
          <ellipse cy="-13.1" rx="3.3" ry="1.3" fill="#cedbd5"/>
          <path d="M-2-11.7v1.5m1.9-1.3v1.5m1.8-1.6v1.5" stroke="#667b78" stroke-width=".45"/>
          <path d="m0-15.7 4.6 5.9h-9.2Z" fill="var(--poison-mark)" stroke="#fff" stroke-width=".65" opacity="var(--show-poison,0)"/>
        </g>
      </defs>
    </svg>
    <div class="rack-head">
      <strong>药瓶架</strong>
      <button v-if="openStart !== null" type="button" @click="closeTray">返回全部 1000 瓶</button>
      <span v-else>10 架 × 100 瓶</span>
    </div>
    <div class="tray-grid" :class="{ enlarged: openStart !== null }">
      <div v-for="start in visibleTrays" :key="start" class="tray"
        v-memo="[bottle, toxic, members, candidates, openStart, focused, placingTray === start ? placing : null]">
        <svg viewBox="0 0 272 297" class="tray-art" :role="openStart === null ? 'img' : 'group'"
          :aria-label="range(start) + ' 号药瓶'">
          <use href="#rack-plate"/>
          <template v-if="openStart === null">
            <use v-for="well in wells" :key="well.index" href="#rack-vial" :x="well.x" :y="well.y"
              class="bottle" :class="classes(start + well.index)" :data-bottle="start + well.index"/>
          </template>
          <template v-else>
            <g v-for="well in wells" :key="well.index" :transform="'translate(' + well.x + ' ' + well.y + ')'"
              class="bottle pickable" :class="classes(start + well.index)" :data-bottle="start + well.index"
              role="button" :aria-label="(start + well.index) + ' 号瓶'" :aria-pressed="start + well.index === bottle"
              :tabindex="start + well.index === focused ? 0 : -1"
              @click="emit('select', start + well.index)" @keydown.enter.prevent="emit('select', start + well.index)"
              @keydown.space.prevent="emit('select', start + well.index)" @keydown="moveFocus($event, start + well.index)">
              <rect class="target" x="-12" y="-16" width="24" height="26" rx="3"/>
              <use href="#rack-vial"/>
              <text class="bottle-id" y="9.2">{{ padded(start + well.index) }}</text>
            </g>
          </template>
          <ellipse v-if="bottle !== null && bottle >= start && bottle < start + perTray"
            :cx="wells[bottle-start].x" :cy="wells[bottle-start].y-6.2"
            rx="8.5" ry="11.3" class="selected-ring" aria-hidden="true"/>
          <g v-if="placingTray === start && placingWell" ref="placementMarkers"
            class="placement-marker" :data-placing="placing" aria-hidden="true"
            :transform="'translate(' + placingWell.x + ' ' + (placingWell.y - 13) + ')'">
            <ellipse rx="9.2" ry="4.4" fill="none" stroke="var(--poison-mark)" stroke-width="1.4"/>
            <g class="flying-tag">
              <path d="M0-3.4 4.6 2.5h-9.2Z" fill="var(--poison-mark)" stroke="white" stroke-width=".8"/>
            </g>
          </g>
        </svg>
        <button v-if="openStart === null" class="tray-zoom" :data-tray-button="start" type="button"
          :aria-label="'放大 ' + range(start) + ' 号药瓶架'" @click="openTray(start)">
          <span>{{ range(start) }}</span>
        </button>
        <div v-else class="tray-navigation">
          <button type="button" :disabled="start === 0" @click="openTray(start - perTray)">上一架</button>
          <strong>{{ range(start) }} 号</strong>
          <button type="button" :disabled="start === 900" @click="openTray(start + perTray)">下一架</button>
        </div>
      </div>
    </div>
    <div class="rack-key">
      <span><i class="ring-key"/>查看中的瓶</span>
      <span v-if="poisonIds.length"><i class="poison-key"/>已设毒瓶</span>
      <span v-if="members"><i class="group-key"/>本组取样瓶</span>
      <span v-if="candidates"><i class="excluded-key"/>已排除</span>
      <small>{{ openStart === null ? '点击瓶架放大选瓶' : '点击瓶号或用方向键定位，回车选择' }}</small>
    </div>
  </section>
</template>

<style scoped>
.bottle-rack {
  --tray-top: #e0e6df; --tray-side: #829695; --tray-rim: #acbdb5; --tray-edge: #7c9190;
  --well: #aab9b2; --vial: #9fb2ac; --vial-edge: #657d78; --ink: #203d3a; --group: #008675; --ring: #995206; --poison-mark: #b74232;
  position: relative; container-type: inline-size; padding: 12px 16px;
}
.rack-parts { position: absolute; overflow: hidden; pointer-events: none; }
.rack-head, .rack-key, .tray-navigation { display: flex; align-items: center; gap: 8px; }
.rack-head { justify-content: space-between; margin-bottom: 8px; font-size: 15px; }
.rack-head > span, .tray-navigation, .rack-key { font-size: 12px; color: var(--vp-c-text-2); }
.rack-head button, .tray-navigation button { color: var(--vp-c-brand-1); min-height: 32px; font-size: 13px; }
.tray-grid { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: 8px; }
.tray { position: relative; min-width: 0; text-align: center; }
.tray-art { width: 100%; height: auto; display: block; overflow: visible; }
.tray-zoom { position: static; display: block; width: 100%; color: var(--vp-c-text-2); font: 600 12px/1.5 var(--vp-font-family-mono); }
.tray-zoom::after { content: ''; position: absolute; inset: 0; border-radius: 6px; }
.tray-zoom:hover::after, .tray-zoom:focus-visible::after { outline: 2px solid var(--vp-c-brand-1); outline-offset: 1px; }
.bottle { color: var(--vial); transition: opacity .28s, color .28s; }
.bottle.in-group { color: var(--group); --vial-edge: var(--group); }
.bottle.poisoned { --show-poison: 1; }
.bottle.excluded { opacity: .26; }
.placement-marker { pointer-events: none; }
.flying-tag { transform: translate(var(--fly-x,0px), var(--fly-y,0px)) scale(var(--fly-scale,1)); }
.selected-ring { fill: none; stroke: var(--ring); stroke-width: 2; pointer-events: none; }
.tray-grid.enlarged { display: block; max-width: 465px; margin: auto; }
.pickable { cursor: pointer; outline: none; }
.target { fill: transparent; }
.pickable:focus-visible .target, .pickable:hover .target { stroke: var(--vp-c-brand-1); stroke-width: 1.25; }
.bottle-id { fill: var(--ink); text-anchor: middle; font: 600 8.3px var(--vp-font-family-mono); }
.tray-navigation { justify-content: space-between; font-variant-numeric: tabular-nums; }
button:disabled { opacity: .35; }
button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 1px; }
.rack-key { margin-top: 12px; flex-wrap: wrap; gap: 4px 12px; line-height: 1.5; }
.rack-key span { display: inline-flex; align-items: center; gap: 4px; }
.rack-key small { font: inherit; margin-left: auto; }
.rack-key i { width: 10px; height: 10px; display: inline-block; border-radius: 50%; }
.ring-key { border: 2px solid var(--ring); }
.rack-key .poison-key { background: var(--poison-mark); border-radius: 0; clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.group-key { background: var(--group); }
.excluded-key { background: var(--vial); opacity: .4; }
@container (max-width: 470px) { .tray-grid { grid-template-columns: repeat(3,minmax(0,1fr)); gap: 8px 5px; } }
@media (prefers-reduced-motion: reduce) {
  .bottle { transition: none; }
  .flying-tag { transform: none; }
}
</style>
