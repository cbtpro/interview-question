<script setup>
import { withBase } from 'vitepress'
import { computed, nextTick, onMounted, ref } from 'vue'
import { data as posts } from '../posts.data.mts'

const selectedTag = ref('')
const page = ref(0)
const results = ref(null)
const pageSize = 20
const counts = new Map()
for (const post of posts) {
  for (const tag of post.tags) counts.set(tag, (counts.get(tag) ?? 0) + 1)
}
const tags = [...counts].sort(([a], [b]) => a.localeCompare(b, 'zh-CN'))
const filtered = computed(() => selectedTag.value ? posts.filter(({ tags }) => tags.includes(selectedTag.value)) : posts)
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const entries = computed(() => filtered.value.slice(page.value * pageSize, (page.value + 1) * pageSize))

onMounted(() => {
  const name = new URL(window.location.href).searchParams.get('tag')
  if (counts.has(name)) selectedTag.value = name
})

function selectTag(name) {
  if (selectedTag.value === name) return
  selectedTag.value = name
  page.value = 0

  const url = new URL(window.location.href)
  if (name) url.searchParams.set('tag', name)
  else url.searchParams.delete('tag')
  window.history.replaceState(window.history.state, '', url)
}

async function changePage(step) {
  page.value += step
  await nextTick()
  results.value?.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <main class="articles">
    <header class="intro">
      <h1>文章</h1>
      <p>按标签筛选面试笔记。</p>
    </header>

    <div class="columns">
      <section class="results" aria-labelledby="article-results">
        <header class="results-title">
          <h2 id="article-results" ref="results">{{ selectedTag || '全部文章' }}</h2>
          <span aria-live="polite">{{ filtered.length }} 篇</span>
        </header>
        <ul class="articles-list">
          <li v-for="post in entries" :key="post.url">
            <a class="article-title" :href="withBase(post.url)">{{ post.title }}</a>
            <div class="article-meta">
              <button v-for="tag in post.tags" :key="tag" type="button" class="article-tag" @click="selectTag(tag)">{{ tag }}</button>
              <time v-if="post.date" :datetime="post.date">{{ post.date }}</time>
            </div>
            <p v-if="post.description">{{ post.description }}</p>
          </li>
        </ul>
        <div v-if="pages > 1" class="article-pagination" aria-label="文章分页">
          <button type="button" :disabled="page === 0" @click="changePage(-1)">上一页</button>
          <span aria-live="polite">{{ page + 1 }} / {{ pages }}</span>
          <button type="button" :disabled="page + 1 === pages" @click="changePage(1)">下一页</button>
        </div>
      </section>

      <aside class="tag-panel" aria-labelledby="article-tags">
        <h2 id="article-tags">按标签筛选</h2>
        <div class="tag-options" role="group" aria-label="文章标签">
          <button type="button" :aria-pressed="!selectedTag" @click="selectTag('')">全部 <small>{{ posts.length }}</small></button>
          <button
            v-for="[tag, count] in tags"
            :key="tag"
            type="button"
            :aria-pressed="selectedTag === tag"
            @click="selectTag(tag)"
          >{{ tag }} <small>{{ count }}</small></button>
        </div>
      </aside>
    </div>
  </main>
</template>

<style scoped>
.articles {
  max-width: 1320px;
  margin: 0 auto;
  padding: 48px clamp(18px, 5vw, 60px) 80px;
}
.intro { margin-bottom: 28px; }
.intro h1 { font-size: clamp(2rem, 4.5vw, 3rem); font-weight: 750; line-height: 1.1; }
.intro p { margin-top: 10px; color: var(--vp-c-text-2); }
.columns { display: grid; grid-template-columns: minmax(0, 1fr) minmax(260px, 330px); gap: 28px; align-items: start; }
.results { min-width: 0; }
.results-title { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--vp-c-divider); }
.results-title h2 { font-size: 1.15rem; font-weight: 680; scroll-margin-top: calc(var(--vp-nav-height) + 20px); }
.results-title span { flex: none; color: var(--vp-c-text-2); font-size: .85rem; }
.articles-list { list-style: none; }
.articles-list li { padding: 13px 0; border-bottom: 1px solid var(--vp-c-divider); }
.article-title { color: var(--vp-c-text-1); font-weight: 630; overflow-wrap: anywhere; }
.article-title:hover { color: var(--vp-c-brand-1); text-decoration: underline; }
.article-meta { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px; font-size: .8rem; color: var(--vp-c-text-2); }
.article-tag { color: var(--vp-c-brand-1); }
.article-tag:hover { text-decoration: underline; }
.articles-list p { color: var(--vp-c-text-2); font-size: .88rem; margin-top: 4px; }
.tag-panel {
  position: sticky;
  top: calc(var(--vp-nav-height) + 18px);
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
}
.tag-panel h2 { margin-bottom: 11px; font-size: 1rem; font-weight: 680; }
.tag-options { display: flex; align-content: flex-start; flex-wrap: wrap; gap: 6px; max-height: min(60dvh, 450px); overflow-y: auto; padding: 3px; }
.tag-options button {
  min-height: 31px;
  padding: 2px 7px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  text-align: left;
  font-size: .84rem;
}
.tag-options button:hover, .tag-options button[aria-pressed="true"] { color: var(--vp-c-brand-1); border-color: var(--vp-c-brand-1); }
.tag-options button[aria-pressed="true"] { background: var(--vp-c-brand-soft); font-weight: 650; }
.tag-options small { margin-left: 1px; color: var(--vp-c-text-2); font-size: .74rem; }
.article-pagination { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 18px; color: var(--vp-c-text-2); font-size: .84rem; }
.article-pagination button { color: var(--vp-c-brand-1); padding: 3px 7px; border-radius: 4px; }
.article-pagination button:disabled { color: var(--vp-c-text-3); cursor: default; }
.article-pagination button:hover:not(:disabled) { background: var(--vp-c-brand-soft); }
.articles :is(a, button):focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }

@media (max-width: 740px) {
  .articles { padding-top: 28px; }
  .columns { grid-template-columns: 1fr; gap: 19px; }
  .tag-panel { position: static; order: -1; }
  .tag-options { max-height: 154px; }
}
</style>
