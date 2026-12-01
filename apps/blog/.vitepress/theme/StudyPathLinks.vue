<script setup lang="ts">
import { useData, withBase } from 'vitepress'
import { computed } from 'vue'
import { studyPaths } from '../study-paths.mts'
import { studyUrl, useStudyStore } from '../study-store.mts'

const { page } = useData()
const { state } = useStudyStore()
const links = computed(() => {
  const url = studyUrl('/' + page.value.relativePath.replace(/\.md$/i, '.html'))
  return studyPaths.flatMap((path) => {
    const index = path.steps.findIndex((step) => step.url === url)
    if (index < 0) return []
    return [{ path, previous: path.steps[index - 1], next: path.steps[index + 1] }]
  })
})

function stepLink(url: string) {
  return withBase(url) + (state.value.readings[url]?.progress > 0 ? '?resume=1' : '')
}
</script>

<template>
  <nav v-for="{ path, previous, next } in links" :key="path.id" class="study-path-links" :aria-label="path.title">
    <a class="study-path-title" :href="withBase('/#study-paths')">{{ path.title }}</a>
    <div class="study-related-steps">
      <a v-if="previous" :href="stepLink(previous.url)">
        <span>上一步</span>{{ previous.title }}
      </a>
      <a v-if="next" :href="stepLink(next.url)">
        <span>下一步</span>{{ next.title }}
      </a>
    </div>
  </nav>
</template>

<style scoped>
.study-path-links { margin-top: 32px; padding-block: 18px; border-top: 1px solid var(--vp-c-divider); }
.study-path-title { color: var(--vp-c-brand-1); font-weight: 650; }
.study-path-title:hover { text-decoration: underline; }
.study-related-steps { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px; }
.study-related-steps a {
  flex: 1 1 12rem;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  color: var(--vp-c-text-1);
}
.study-related-steps a:hover { border-color: var(--vp-c-brand-1); }
.study-related-steps span { display: block; color: var(--vp-c-text-2); font-size: .8rem; }
</style>
