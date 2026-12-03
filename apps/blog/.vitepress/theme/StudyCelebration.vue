<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useStudyStore } from '../study-store.mts'
import { chooseEffect, playEffect, type Effect } from './study-celebration-effects.mts'

const { celebrations, dismissCelebration } = useStudyStore()
const current = computed(() => celebrations.value[0])
const canvas = ref<HTMLCanvasElement>()
let previousEffect: Effect | undefined

onMounted(() => {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  watch(current, (item, _, onCleanup) => {
    if (!item) return
    const duration = item.kind === 'path' ? 3200 : 2200
    let stopEffect: (() => void) | undefined
    if (canvas.value && !motion.matches) {
      previousEffect = chooseEffect(previousEffect)
      stopEffect = playEffect(canvas.value, previousEffect, duration)
    }
    const respectMotion = () => { if (motion.matches) stopEffect?.() }
    motion.addEventListener('change', respectMotion)
    const timer = window.setTimeout(dismissCelebration, duration)
    onCleanup(() => {
      window.clearTimeout(timer)
      motion.removeEventListener('change', respectMotion)
      stopEffect?.()
    })
  }, { flush: 'post', immediate: true })
})
</script>

<template>
  <div class="study-celebration">
    <canvas v-if="current" ref="canvas" aria-hidden="true" />
    <div role="status" aria-live="polite" aria-atomic="true">
      <div v-if="current" class="study-milestone">
        <span aria-hidden="true">{{ current.kind === 'path' ? '🏆' : '✓' }}</span>
        <div>
          <strong>{{ current.kind === 'path' ? '学习路线已完成' : '文章已完成' }}</strong>
          <div>{{ current.title }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.study-celebration { position: fixed; inset: 0; z-index: 40; pointer-events: none; }
.study-celebration canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.study-milestone {
  position: absolute;
  bottom: max(24px, env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 12px;
  width: max-content;
  max-width: calc(100% - 32px);
  padding: 10px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  box-shadow: var(--vp-shadow-3);
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-2);
  font-size: .875rem;
  line-height: 1.5;
}
.study-milestone strong { color: var(--vp-c-text-1); }
.study-milestone > span { color: var(--vp-c-brand-1); font-size: 1.4rem; }
@media (prefers-reduced-motion: reduce) {
  .study-celebration canvas { display: none; }
}
</style>
