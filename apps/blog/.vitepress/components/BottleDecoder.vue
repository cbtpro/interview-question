<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import BottleRack from './BottleRack.vue'
import MouseAssay from './MouseAssay.vue'
import AssayTimeline from './AssayTimeline.vue'
import { BOTTLE_COUNT, decode, groupContains, planForBudget, planForPoisons, simulate } from './bottle-testing.mjs'

const bottles = Array.from({ length: BOTTLE_COUNT }, (_, id) => id)
const mode = ref('poisons')
const poisonInput = ref('1')
const mouseInput = ref('10')
const firstBottle = ref(13)
const inspected = ref(null)
const names = ['放置毒药', '混合喂药', '观察小鼠', '定位毒瓶']

// The initial example must be identical in the prerendered page and after hydration.
function shuffledBottles(seed) {
  const order = [...bottles]
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor((seed / 4294967296) * (i + 1))
    const previous = order[i]
    order[i] = order[j]
    order[j] = previous
  }
  return order
}
const order = shallowRef(shuffledBottles(13))
const isCount = (text, min) => /^\d{1,4}$/.test(text) && Number(text) >= min && Number(text) <= BOTTLE_COUNT
const configured = computed(() => mode.value === 'poisons' ? isCount(poisonInput.value, 1) : isCount(mouseInput.value, 0))
const plan = computed(() => {
  if (!configured.value) return null
  return mode.value === 'poisons' ? planForPoisons(Number(poisonInput.value)) : planForBudget(Number(mouseInput.value))
})
const poisonCount = computed(() => plan.value ? Number(poisonInput.value) : 0)
const poisons = computed(() => poisonCount.value
  ? [firstBottle.value, ...order.value.filter(id => id !== firstBottle.value).slice(0, poisonCount.value - 1)]
  : [])
const outcomes = computed(() => plan.value ? simulate(plan.value, poisons.value) : new Uint8Array())
const formula = computed(() => {
  if (!plan.value) return ''
  if (plan.value.kind === 'binary') return '单毒瓶的最少用量为 10 只。每只读取瓶号的一位，10 位可区分 1024 种结果。'
  if (plan.value.kind === 'known') return '已知全部 1000 瓶都有毒，直接确定瓶号，所需小鼠为 0 只。'
  if (plan.value.kind === 'individual') return '每瓶单独取样，一只对应一瓶。所有小鼠在同一轮测试。'
  const { columns, buckets } = plan.value
  return `用 ${columns} 种规则分组，每种规则将瓶子分入 ${buckets} 个样本。共用 ${columns} × ${buckets} = ${plan.value.mice} 只小鼠，同时测试。`
})

const position = ref(0)
const playing = ref(false)
const panel = ref(null)
const phase = computed(() => Math.min(3, Math.floor(position.value * 4)))
const frame = computed(() => position.value * 4 - phase.value)
const placedCount = computed(() => phase.value ? poisonCount.value : Math.min(poisonCount.value, Math.floor(frame.value * 1.4 * poisonCount.value)))
const placement = computed(() => {
  if (phase.value !== 0 || placedCount.value >= poisonCount.value) return null
  return {
    id: poisons.value[placedCount.value],
    progress: frame.value * 1.4 * poisonCount.value - placedCount.value,
  }
})
const observedCount = computed(() => phase.value < 3 ? 0 : Math.floor(Math.min(1, frame.value * 1.15) * outcomes.value.length))
const possible = computed(() => phase.value === 3 && plan.value ? decode(plan.value, outcomes.value, observedCount.value) : null)
const complete = computed(() => possible.value !== null && observedCount.value === outcomes.value.length)
const marks = computed(() => {
  if (phase.value < 2) return poisons.value.slice(0, placedCount.value)
  return complete.value ? [...possible.value] : []
})
const testIndex = computed(() => {
  if (!outcomes.value.length) return -1
  if (inspected.value !== null) return inspected.value
  if (phase.value === 1 && outcomes.value.length === 10) return Math.min(9, Math.floor(frame.value * 10))
  if (phase.value === 3 && observedCount.value) return observedCount.value - 1
  return 0
})
const members = computed(() => {
  if (!plan.value || testIndex.value < 0 || (phase.value !== 1 && inspected.value === null)) return null
  return new Set(bottles.filter(id => groupContains(plan.value, testIndex.value, id)))
})
const deaths = computed(() => outcomes.value.reduce((a, b) => a + b, 0))
const resultIds = computed(() => possible.value ? [...possible.value] : [])
const groupReadout = computed(() => {
  const index = testIndex.value
  if (!members.value || index < 0) return ''
  const weight = plan.value.kind === 'binary' ? `（位权 ${2 ** (9 - index)}）` : ''
  return `${index + 1} 号鼠${weight}的样本来自图中标记的 ${members.value.size} 瓶。`
})
const phaseReport = computed(() => {
  if (!plan.value) return ''
  if (plan.value.kind === 'known') return '1000 瓶全部有毒，已由题设确定。'
  if (phase.value === 0) return `已放置 ${placedCount.value} / ${poisonCount.value} 瓶毒药。`
  if (phase.value === 1) return '所有小鼠同时饮用各自的混合样本。点击一只小鼠可查看样本来源。'
  if (phase.value === 2) return `一小时后，${deaths.value} 只死亡，${plan.value.mice - deaths.value} 只存活。`
  if (complete.value) return `已定位全部 ${resultIds.value.length} 瓶毒药。`
  return `已读取 ${observedCount.value} / ${plan.value.mice} 组结果，剩余 ${possible.value.size} 瓶候选。`
})

function seek(value) {
  playing.value = false
  inspected.value = null
  position.value = Math.max(0, Math.min(1, value))
}
function configure(field, value) {
  seek(0)
  mode.value = field
  if (field === 'poisons') {
    poisonInput.value = value
    mouseInput.value = isCount(value, 1) ? String(planForPoisons(Number(value)).mice) : ''
  } else {
    mouseInput.value = value
    poisonInput.value = isCount(value, 0) ? String(planForBudget(Number(value))?.maxPoisons ?? 0) : ''
  }
}
function chooseBottle(id) {
  firstBottle.value = id
  seek(.23)
}
function editBottle(event) {
  const input = event.target
  if (isCount(input.value, 0) && Number(input.value) < BOTTLE_COUNT) chooseBottle(Number(input.value))
  else input.value = firstBottle.value
}
function rearrange() {
  const shuffled = shuffledBottles(Math.floor(Math.random() * 4294967296))
  order.value = shuffled
  firstBottle.value = shuffled[0]
  seek(0)
}
function inspectMouse(index) {
  playing.value = false
  inspected.value = index
}

const duration = 16000
let raf = 0, lastTick = 0, inView = false, observer, motion
function tick(now) {
  if (now - lastTick >= 50) {
    position.value = Math.min(1, position.value + (now - lastTick) / duration)
    lastTick = now
  }
  if (position.value === 1) playing.value = false
  else raf = requestAnimationFrame(tick)
}
function syncClock() {
  cancelAnimationFrame(raf)
  if (playing.value && inView && !document.hidden) {
    lastTick = performance.now()
    raf = requestAnimationFrame(tick)
  }
}
function togglePlay() {
  if (!playing.value && position.value === 1) seek(0)
  inspected.value = null
  playing.value = !playing.value
}
function motionChanged() {
  if (motion.matches) playing.value = false
}
watch(playing, syncClock)
onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  playing.value = !motion.matches
  motion.addEventListener('change', motionChanged)
  observer = new IntersectionObserver(entries => {
    inView = entries[entries.length - 1].isIntersecting
    syncClock()
  })
  observer.observe(panel.value)
  document.addEventListener('visibilitychange', syncClock)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  observer?.disconnect()
  motion?.removeEventListener('change', motionChanged)
  document.removeEventListener('visibilitychange', syncClock)
})
</script>

<template>
  <figure id="bottle-decoder" ref="panel" class="decoder" aria-label="千瓶药水分组实验">
    <header class="bench-header">
      <div class="bench-heading"><h3>千瓶药水实验台</h3><span>1000 瓶 · 一轮观测</span></div>
      <div class="settings">
        <label>毒瓶数 <input type="number" min="1" max="1000" step="1" inputmode="numeric"
          :value="poisonInput" :aria-invalid="mode==='poisons' && !configured" @input="configure('poisons', $event.target.value)"></label>
        <span aria-hidden="true" class="both-ways">⇄</span>
        <label>小鼠数 <input type="number" min="0" max="1000" step="1" inputmode="numeric"
          :value="mouseInput" :aria-invalid="mode==='mice' && !configured" @input="configure('mice', $event.target.value)"></label>
      </div>
      <p v-if="!configured" role="status">请输入{{ mode==='poisons' ? ' 1–1000 的毒瓶数' : ' 0–1000 的小鼠数' }}。</p>
      <p v-else-if="!plan" role="status">预算不足。即使只有 1 瓶有毒，保证定位也需要至少 10 只小鼠。</p>
      <template v-else>
        <p v-if="mode==='mice'">按本演示的方案，给定预算最多保证定位 <b>{{ poisonCount }}</b> 瓶。实际使用 {{ plan.mice }} 只小鼠。</p>
        <p>{{ formula }}</p>
        <details v-if="plan.kind==='polynomial' || plan.kind==='individual'"><summary>多毒瓶的用量如何计算？</summary>
          <p>一只小鼠死亡只说明它的样本中至少有一瓶带毒。多瓶共用普通二进制编码会产生歧义，例如 1 号与 2 号会合成与 3 号相同的读数。</p>
          <p v-if="plan.kind==='polynomial'">把瓶号写成 {{ plan.buckets }} 进制，用各位作为多项式系数。每种分组规则取一个不同的横坐标，把函数值对 {{ plan.buckets }} 取余，相同余数的瓶子分到一组。两瓶最多在 {{ plan.degree }} 种规则下同组。{{ plan.columns }} 种规则超过毒瓶数乘以 {{ plan.degree }}，因此每个无毒瓶至少落入一组无毒样本，可由存活的小鼠排除。</p>
          <p>在逐瓶检测和上述分组设计中选取能保证识别、用鼠较少的方案。多毒瓶的用量是构造上界，理论最少用量可能更低。</p>
        </details>
      </template>
    </header>
    <template v-if="plan">
      <div class="transport">
        <button v-if="plan.mice" class="play" type="button" @click="togglePlay">{{ playing ? '暂停' : position===1 ? '重播' : '播放' }}</button>
        <button v-else type="button" class="play" @click="seek(1)">查看结论</button>
        <p><b>{{ names[phase] }}</b>　{{ phaseReport }}</p>
      </div>
      <AssayTimeline :model-value="position" @update:model-value="seek" />
      <div class="workbench">
        <div class="arrange">
          <label>首个毒瓶编号 <input aria-label="指定毒瓶编号" type="number" min="0" max="999" :value="firstBottle" @change="editBottle"></label>
          <button type="button" @click="rearrange">重新布置</button>
        </div>
        <BottleRack :bottle="firstBottle" :placing="placement?.id" :placement-progress="placement?.progress ?? 0"
          :poison-ids="marks" :members="members" :candidates="possible" @select="chooseBottle" />
        <div class="mouse-bench">
          <MouseAssay :outcomes="outcomes" :phase="phase" :frame="frame" :active-test="testIndex" @inspect="inspectMouse"/>
          <p v-if="groupReadout" class="group-readout">{{ groupReadout }}</p>
        </div>
      </div>
      <figcaption v-if="phase===3" class="results">
        <div v-if="complete">
          <strong>毒瓶编号</strong>
          <span v-if="resultIds.length===1000">0–999（全部）</span>
          <span v-else-if="resultIds.length<=20">{{ resultIds.join('、') }} 号</span>
          <details v-else><summary>查看全部 {{ resultIds.length }} 个瓶号</summary><p>{{ resultIds.join('、') }}</p></details>
        </div>
        <p v-if="plan.kind==='binary'">按位权从 512 到 1 读取，死亡记 1、存活记 0。<b v-if="complete">{{ [...outcomes].join('') }}₂ = {{ resultIds[0] }} 号</b></p>
        <p v-else-if="plan.kind!=='known'">将存活小鼠所对应的瓶子排除，剩余瓶号即为解。所有读数来自同一轮测试。</p>
      </figcaption>
    </template>
  </figure>
</template>

<style scoped>
.decoder {
  --vp-c-text-1:#203b35; --vp-c-text-2:#536961; --vp-c-brand-1:#106653; --vp-c-bg:#fffef8; --vp-c-divider:#d5ded4;
  color-scheme: light; color: var(--vp-c-text-1); background: #f8faf4; border: 1px solid #ced8cb; border-radius: 16px;
  margin: 24px 0; overflow: clip; scroll-margin-top: calc(var(--vp-nav-height) + 24px);
}
.bench-header { background: #eef3e9; padding: 18px 20px 14px; }
.bench-heading, .settings, .arrange, .transport { display:flex; align-items:center; flex-wrap:wrap; gap:10px; }
.bench-heading { justify-content: space-between; margin-bottom: 14px; }
.bench-heading h3 { margin: 0; font-size: 20px; color:#173f35; }
.bench-heading span, .bench-header p, .arrange { font-size:13px; color:var(--vp-c-text-2); }
.decoder p { margin: 6px 0 0; line-height: 1.65; }
.decoder details { margin-top:6px; font-size:13px; }
.decoder summary { cursor:pointer; color:var(--vp-c-brand-1); }
.settings label, .arrange label { display: inline-flex; align-items:center; gap:8px; font-size:14px; }
.settings input, .arrange input { width: 66px; background:white; border:1px solid #b3c3b5; color:#25443c; padding:3px 6px; border-radius:6px; font-variant-numeric:tabular-nums; }
.both-ways { color:#6e8477; }
.decoder :deep(.timeline) { position: sticky; top: calc(var(--vp-nav-height) + var(--vp-layout-top-height, 0px)); z-index: 3; border-radius: 0; border-inline: 0; }
@media (max-width: 959px) { .decoder :deep(.timeline) { top: calc(46px + var(--vp-layout-top-height, 0px)); } }
.transport { flex-wrap:nowrap; padding:14px 16px 4px; gap:12px; }
.transport p { margin:0; font-size:13px; }
.play { flex:none; padding:6px 13px; font-size:13px; font-weight:600; background:#186851; color:white; border-radius:6px; }
.workbench { border-top:1px solid #d6dfd1; }
.arrange { padding:10px 16px 0; justify-content: space-between; }
.arrange label { font-size:13px; }
.arrange button { font-size:13px; color:var(--vp-c-brand-1); }
.mouse-bench, .results { padding:12px 16px; border-top:1px solid #d6dfd1; }
.group-readout, .results p, .results div { font-size:13px; }
.group-readout { color:#406452; }
.results { background:#eef4e9; }
.results div { display:flex; flex-wrap:wrap; align-items:baseline; column-gap:12px; }
.decoder :is(button,input,summary):focus-visible { outline:2px solid #176951; outline-offset:2px; }
@media(max-width:520px) { .bench-header { padding:14px; } .transport { align-items:flex-start; } }
</style>
