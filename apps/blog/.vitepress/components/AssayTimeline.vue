<script setup>
import { computed, useId } from 'vue'

const props = defineProps({ modelValue: { type: Number, required: true } })
const emit = defineEmits(['update:modelValue'])
const phases = ['放置毒药', '混合喂药', '观察小鼠', '定位毒瓶']
const inputId = useId()
const progress = computed(() => Math.max(0, Math.min(1, props.modelValue)))
const percent = computed(() => Math.round(progress.value * 100))
const phase = computed(() => Math.min(phases.length - 1, Math.floor(progress.value * phases.length)))

function seek(value) {
  emit('update:modelValue', Math.max(0, Math.min(1, value)))
}

function handleKey(event) {
  const step = event.shiftKey ? .1 : .01
  const delta = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step, PageDown: -.25, PageUp: .25 }[event.key]
  if (delta === undefined && event.key !== 'Home' && event.key !== 'End') return
  event.preventDefault()
  if (event.key === 'Home') seek(0)
  else if (event.key === 'End') seek(1)
  else seek(progress.value + delta)
}
</script>

<template>
  <div class="timeline" :style="{ '--elapsed': (progress * 100) + '%' }">
    <div class="caption">
      <label :for="inputId">演示进度</label>
      <span aria-hidden="true">{{ percent }}%</span>
    </div>
    <div class="control">
      <div class="rail" aria-hidden="true">
        <i v-for="n in 5" :key="n" :class="{ passed: progress >= (n - 1) / 4 }" :style="{ left: (n - 1) * 25 + '%' }"/>
      </div>
      <input :id="inputId" type="range" min="0" max="1" step=".001" :value="progress" aria-label="演示进度"
        :aria-valuetext="phases[phase] + '，' + percent + '%'"
        @pointerdown="seek(progress)" @input="seek($event.target.valueAsNumber)" @keydown="handleKey">
    </div>
    <div class="milestones" role="group" aria-label="跳到实验阶段">
      <button v-for="(name, i) in phases" :key="name" type="button" :aria-current="phase === i ? 'step' : undefined"
        @click="seek(i / phases.length)">{{ name }}</button>
    </div>
  </div>
</template>

<style scoped>
.timeline { --rail-ink: #276653; --knob: 20px; color-scheme: light; padding: 10px 14px 5px; background: #f3f6f2; border: 1px solid #d5dfd6; border-radius: 9px; color: #253e34; }
.caption { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; font-size: 13px; line-height: 1.4; }
.caption label { font-weight: 600; }
.caption span { font: 12px/1.4 var(--vp-font-family-mono, monospace); color: #52675d; font-variant-numeric: tabular-nums; }
.control { position: relative; height: 40px; }
.rail { position: absolute; top: calc(50% - 2px); left: calc(var(--knob) / 2); right: calc(var(--knob) / 2); height: 4px; border-radius: 3px; background: linear-gradient(to right, var(--rail-ink) var(--elapsed), #c7d4c9 var(--elapsed)); }
.rail i { position: absolute; top: 50%; transform: translate(-50%,-50%); width: 8px; height: 8px; border: 2px solid #a6b8ac; border-radius: 50%; background: #f3f6f2; }
.rail .passed { background: var(--rail-ink); border-color: var(--rail-ink); }
.control input { appearance: none; position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; padding: 0; border: 0; border-radius: 5px; background: transparent; cursor: pointer; touch-action: pan-y; }
.control input::-webkit-slider-runnable-track { height: var(--knob); background: transparent; }
.control input::-moz-range-track { height: var(--knob); background: transparent; }
.control input::-webkit-slider-thumb { appearance: none; box-sizing: border-box; width: var(--knob); height: var(--knob); border: 3px solid #fff; border-radius: 50%; background: var(--rail-ink); box-shadow: 0 0 0 1px var(--rail-ink), 0 2px 4px #1e3b2c30; }
.control input::-moz-range-thumb { box-sizing: border-box; width: var(--knob); height: var(--knob); border: 3px solid #fff; border-radius: 50%; background: var(--rail-ink); box-shadow: 0 0 0 1px var(--rail-ink), 0 2px 4px #1e3b2c30; }
.control input:focus-visible, .milestones button:focus-visible { outline: 2px solid var(--rail-ink); outline-offset: 2px; }
.milestones { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-inline: calc(var(--knob) / 2); }
.milestones button { justify-self: start; min-height: 32px; padding: 2px 0 5px; color: #57695f; font-size: clamp(11px, 2.8vw, 13px); line-height: 1.35; white-space: nowrap; }
.milestones [aria-current] { color: var(--rail-ink); font-weight: 700; }
.milestones button:hover { text-decoration: underline; }
@media (forced-colors: active) { .control input { appearance: auto; } .rail { display: none; } }
</style>
