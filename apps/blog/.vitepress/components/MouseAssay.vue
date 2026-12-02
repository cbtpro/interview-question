<script setup>
import { computed, ref, useId, watch } from 'vue'

const props = defineProps({
  outcomes: { type: [Array, Uint8Array], required: true },
  phase: { type: Number, required: true },
  frame: { type: Number, default: 0 },
  activeTest: { type: Number, default: -1 },
})
const emit = defineEmits(['inspect'])
const prefix = useId()
const part = name => '#' + prefix + '-' + name
const paint = name => 'url(' + part(name) + ')'
const batchSize = 10
const page = ref(0)
const pageCount = computed(() => Math.ceil(props.outcomes.length / batchSize))
watch(() => props.activeTest, index => {
  if (index >= 0 && index < props.outcomes.length) page.value = Math.floor(index / batchSize)
}, { immediate: true })
watch(pageCount, count => { page.value = Math.max(0, Math.min(page.value, count - 1)) })

const observed = computed(() => props.phase >= 2)
const deaths = computed(() => props.outcomes.reduce((n, hit) => n + Number(hit), 0))
const progress = computed(() => Math.max(0, Math.min(1, props.frame)))
const shown = computed(() => {
  const start = page.value * batchSize
  const count = Math.max(0, Math.min(batchSize, props.outcomes.length - start))
  return Array.from({ length: count }, (_, i) => {
    const index = start + i
    const dead = observed.value && Boolean(props.outcomes[index])
    const t = progress.value
    // All mice drink together. A smooth excursion returns the muzzle to rest before observation.
    const sip = props.phase === 1 ? Math.sin(Math.PI * t) ** 2 : 0
    const rest = dead ? (props.phase === 2 ? Math.min(1, t * 5) : 1) : 0
    const breath = dead ? 0 : Math.sin((props.phase + t) * Math.PI * 4 + index) * .65
    return {
      index, dead,
      label: observed.value ? (dead ? '死亡' : '存活') : (props.phase === 1 ? '饮样' : '待测'),
      position: 'translate(' + (13 * sip) + ' 0)',
      flank: 'translate(59 54) scale(1 ' + (1 + (breath - 4 * rest) / 22) + ') translate(-59 -54)',
      head: 'rotate(' + (13 * sip + 17 * rest) + ' 75 44)',
    }
  })
})
const remaining = computed(() => props.phase === 0 ? 1 : props.phase === 1 ? 1 - progress.value * .72 : .28)
</script>

<template>
  <section class="mouse-assay" aria-label="小白鼠观察台">
    <header class="assay-header">
      <span class="assay-title">小白鼠观察台</span>
      <span v-if="observed" class="observation">死亡 {{ deaths }} 只 · 存活 {{ outcomes.length - deaths }} 只</span>
      <span v-else class="observation">共 {{ outcomes.length }} 只</span>
    </header>
    <p v-if="!outcomes.length" class="empty">本次没有参与测试的小白鼠。</p>
    <template v-else>
      <svg class="parts" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient :id="prefix+'-fur'" x1=".12" y1="0" x2=".86" y2="1">
            <stop stop-color="#fffef8"/><stop offset=".5" stop-color="#fcfcf7"/>
            <stop offset=".81" stop-color="#e1e6de"/><stop offset="1" stop-color="#b7c1b9"/>
          </linearGradient>
          <linearGradient :id="prefix+'-steel'" x1="0" y1=".2" x2="1" y2=".35">
            <stop stop-color="#7c9190"/><stop offset=".24" stop-color="#d9e2da"/>
            <stop offset=".51" stop-color="#f3f2e6"/><stop offset=".85" stop-color="#a2b3ac"/><stop offset="1" stop-color="#6b817f"/>
          </linearGradient>
          <g :id="prefix+'-tray'">
            <ellipse cx="76" cy="66" rx="64" ry="6" fill="#798c7d" opacity=".17"/>
            <path d="m15 61 10 1v6l-2 1-8-1z m106 6 10 0-1 5-3 1-6-1z" fill="#687b76"/>
            <path d="M8 60.7 15 48.4 17.6 47.1 22.3 46.8 136.9 53 141 53.8 142 55.3V57.9L135 70.3 132.4 71.5 127.7 71.9 13.1 65.6 9 64.8 8 63.3Z" fill="#98a8a1"/>
            <path d="m136.9 53 4.1.8 1 1.5-7 12.3-2.6 1.3-4.7.3L13.1 63 9 62.2 8 60.7l7-12.3 2.6-1.3 4.7-.3Z" fill="#e4e8db"/>
            <path d="m136.5 53.8 2.4.5.7.9-7.1 12.3-1.5.7-2.9.2-114.6-6.2-2.4-.5-.7-.9 7.1-12.3 1.5-.7 2.9-.2Z" fill="none" stroke="#b4c0b3" stroke-width=".6"/>
            <g fill="#8d9e94"><ellipse cx="17" cy="60.8" rx="1.2" ry=".62"/><ellipse cx="130.5" cy="66.2" rx="1.2" ry=".62"/></g>
          </g>
          <g :id="prefix+'-trough'">
            <path d="M99 55q14-7 30 0l-4 8q-9 4-22-1z" :fill="paint('steel')" stroke="#849893" stroke-width=".7"/>
            <ellipse cx="114" cy="54.7" rx="15" ry="4.7" fill="#d1dbd2" stroke="#7b908a" stroke-width=".7"/>
            <ellipse cx="114" cy="55.2" rx="12.2" ry="2.8" fill="#718781"/>
          </g>
          <g :id="prefix+'-flank'">
            <path d="M34 49q-7-7-4-17 5-17 26-17c12 0 19 7 24 16l-1 14q-4 11-22 11-15 0-23-7Z"
              :fill="paint('fur')" stroke="#707e75" stroke-width="1"/>
            <path d="M37 45c4-12 16-11 19-3m-13 7q6 4 13 1" fill="none" stroke="#aeb9ac" stroke-linecap="round" stroke-width=".8"/>
            <path d="m39 26 2-1m6-5 3-.6m-9 9 1.8-.8m16 5 2.1-1.1" stroke="#bac3b9" stroke-width=".8" stroke-linecap="round"/>
          </g>
          <g :id="prefix+'-face'">
            <path d="M79 30q-2-10 4-12 7-2 8 5 1 5-3 8Z" fill="#e2d7cf" stroke="#9d9f96" stroke-width=".75"/>
            <path d="M67 34q2-7 11-8c8-.5 12 5 16 11l8 7q1.5 2.8-3 4l-10 3c-8 2-16-1-19-6"
              :fill="paint('fur')" stroke="#79867e" stroke-width=".9"/>
            <path d="M71 34c-5-1-8-8-6-14 1.3-4.2 7-5.5 10-1.7 3.5 4 3 12.1-.7 15" fill="#f2e7dd" stroke="#9b9e91" stroke-width="1"/>
            <path d="M70.7 30q-5.8-8.1-1.4-10.5 4.2-1.4 5 5.5.5 3.9-1.6 5.6" fill="#e0bdb1"/>
            <path d="M99.5 44.7q2-2.2 4.1-.1.4 1.6-2 2.2Z" fill="#b9867c"/>
            <path d="m95 46 10-3m-10 4 11 .7m-11 0 7 3" stroke="#788479" stroke-width=".65" stroke-linecap="round" fill="none"/>
            <g fill="#a1a799"><circle cx="94" cy="44.4" r=".7"/><circle cx="96.5" cy="45.8" r=".6"/></g>
          </g>
        </defs>
      </svg>
      <div class="cages" role="group" aria-label="点选小鼠查看来源瓶">
        <button v-for="mouse in shown" :key="mouse.index" type="button" class="cage"
          :class="{ selected: mouse.index === activeTest, dead: mouse.dead }"
          :data-mouse="mouse.index" :aria-pressed="mouse.index === activeTest"
          :aria-label="(mouse.index + 1) + ' 号鼠，' + mouse.label + '，查看来源瓶'"
          @click="emit('inspect', mouse.index)">
          <svg viewBox="0 9 150 65" aria-hidden="true" focusable="false">
            <use :href="part('tray')"/>
            <ellipse cx="66" cy="54" rx="32" ry="5" fill="#829887" opacity=".21"/>
            <g :transform="mouse.position">
              <path d="M35 46C23 47 25 57 15 56 8 55 8 50 12 48.5" fill="none" stroke="#bc9889" stroke-width="2.6" stroke-linecap="round"/>
              <path d="M34 45.7c-10 2.1-10.1 13-20.8 9.7" fill="none" stroke="#e1c9b7" stroke-width="1.2" stroke-linecap="round"/>
              <path d="m56 48 1 5 8 .8q2.3 2-1 2l-11-.5-2-5m21-5 2 7 8 1q1.2 2.1-2.5 2l-9-1-2.5-7" fill="#d3b7a7" stroke="#a99e91" stroke-width=".65"/>
              <use :href="part('flank')" :transform="mouse.flank"/>
              <path d="M46 50q3 3 7 3.8l7 .8q2.4 1 .8 2.3l-8.2.5q-4.8-.5-9.3-3.7m26-6 3 6.3 7.5 1.5q.9 1.8-2.2 1.9l-8.2-1-3.7-5.4" fill="#e4c7b6" stroke="#aa9f90" stroke-width=".8"/>
              <g :transform="mouse.head">
                <use :href="part('face')"/>
                <template v-if="!mouse.dead">
                  <ellipse cx="87.4" cy="36.9" rx="2.1" ry="2.4" fill="#484841"/>
                  <circle cx="88.1" cy="36.2" r=".72" fill="#fcfcf3"/>
                </template>
                <path v-else d="M84.6 37.4q2.7 2.4 5.2-.7" fill="none" stroke="#68675e" stroke-width="1.1" stroke-linecap="round"/>
              </g>
            </g>
            <use :href="part('trough')"/>
            <ellipse cx="114" cy="55" :rx="9.6 + 2.4 * remaining" :ry="1.6 + .8 * remaining" fill="#80a69b"/>
          </svg>
          <span class="cage-label"><b>{{ mouse.index+1 }} 号鼠</b><span class="reading">{{ mouse.label }}</span></span>
        </button>
      </div>
      <nav v-if="pageCount > 1" class="assay-pages" aria-label="小鼠分批观察">
        <button type="button" aria-label="上一批小鼠" :disabled="page===0" @click="page--">‹</button>
        <label>第 <select v-model.number="page" aria-label="选择小鼠批次">
          <option v-for="p in pageCount" :key="p" :value="p-1">{{ p }}</option>
        </select> / {{ pageCount }} 批</label>
        <button type="button" aria-label="下一批小鼠" :disabled="page>=pageCount-1" @click="page++">›</button>
      </nav>
    </template>
  </section>
</template>

<style scoped>
.mouse-assay { color-scheme: light; color: #304743; container-type: inline-size; }
.assay-header, .assay-pages, .cage-label { display: flex; align-items: center; }
.assay-header { justify-content: space-between; gap: 8px; flex-wrap: wrap; margin: 0 0 8px; }
.assay-title { font-size: 14px; font-weight: 650; }
.observation, .empty { color: #52645f; font-size: 12px; }
.cages { display: grid; grid-template-columns: repeat(5,minmax(0,1fr)); gap: 4px; }
.cage { position: relative; min-width: 0; padding: 2px 0 5px; background: #f4f6ee; border: 1px solid #d6dfd4; border-radius: 7px; color: #30443c; cursor: pointer; }
.cage:hover { background: #edf2e9; }
.cage.selected { border-color: #3c766d; box-shadow: inset 0 0 0 1px #3c766d; background: #e8f1e8; }
.cage svg { display: block; width: 100%; height: auto; }
.cage-label { justify-content: center; gap: 5px; font-size: 11px; line-height: 16px; font-variant-numeric: tabular-nums; }
.cage-label b { font-weight: 600; }
.reading { color: #52645d; }
.dead .reading { color: #894737; font-weight: 650; }
.assay-pages { justify-content: center; gap: 10px; margin-top: 8px; font-size: 12px; }
.assay-pages button, .assay-pages select { min-height: 30px; border: 1px solid #c2cec4; border-radius: 5px; background: #fafbf6; color: #344b40; }
.assay-pages button { min-width: 30px; font-size: 20px; line-height: 1; }
.assay-pages select { appearance: auto; padding: 0 3px; font: inherit; }
.assay-pages button:disabled { opacity: .45; }
.mouse-assay :is(button,select):focus-visible { outline: 2px solid #17675a; outline-offset: 1px; }
.parts { position: absolute; pointer-events: none; overflow: hidden; }
@container (max-width: 460px) { .cages { grid-template-columns: repeat(3,minmax(0,1fr)); } }
@container (max-width: 275px) { .cages { grid-template-columns: repeat(2,minmax(0,1fr)); } }
</style>
