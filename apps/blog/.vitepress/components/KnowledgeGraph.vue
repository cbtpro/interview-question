<script setup>
import { useRouter, withBase } from 'vitepress'
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { data as graph } from '../knowledge.data.mts'
import TagCloud from './TagCloud.vue'
import { boardColumns, layoutKnowledgeBoard } from './knowledge-board.mjs'

const router = useRouter()
const boardWidth = ref(800)
const columns = computed(() => boardColumns(boardWidth.value))
const pageSize = computed(() => overview.value ? 8 : Math.min(columns.value * 7, 36))
const query = ref('')
const topic = ref(null)
const article = ref(null)
const page = ref(0)
const hovered = ref(null)
const plot = ref(null)
const flatCanvas = ref(null)
const webglCanvas = ref(null)
const hasThree = ref(false)
const dark = ref(false)
const projections = shallowRef({})

const incoming = graph.articles.map(() => [])
graph.articles.forEach(({ links }, from) => {
  for (const to of links) incoming[to].push(from)
})
const topTopics = graph.topics.map((_, index) => index).sort((a, b) =>
  graph.topics[b].articles.length - graph.topics[a].articles.length || a - b,
)
const overviewLinks = [...graph.topicLinks].sort((a, b) => b.count - a.count)
const words = computed(() => query.value.trim().toLocaleLowerCase('zh-CN').split(/\s+/).filter(Boolean))
const currentArticle = computed(() => article.value === null ? null : graph.articles[article.value])
const currentTopic = computed(() => topic.value === null ? null : graph.topics[topic.value])
const overview = computed(() => topic.value === null)
const title = computed(() => currentArticle.value ? '文章引用' : currentTopic.value?.name ?? '标签总览')
const listTitle = computed(() => {
  if (currentArticle.value) return '关联文章'
  if (words.value.length) return '搜索结果'
  return overview.value ? '标签目录' : '标签文章'
})

function matches(text) {
  const normalized = text.toLocaleLowerCase('zh-CN')
  return words.value.every((word) => normalized.includes(word))
}

function topicItem(id) {
  const entry = graph.topics[id]
  return {
    kind: 'topic', id, key: 't' + id, label: entry.name,
    detail: entry.articles.length + ' 篇',
    size: Math.min(32, 10 + Math.sqrt(entry.articles.length) * 1.8),
  }
}

function articleItem(id, detail = '') {
  const entry = graph.articles[id]
  return { kind: 'article', id, key: 'a' + id, label: entry.title, detail, size: 13 }
}

function articleHref(id) {
  return withBase(graph.articles[id].url)
}

const directory = computed(() => {
  if (currentArticle.value) {
    const out = new Set(currentArticle.value.links)
    const into = new Set(incoming[article.value])
    return [...new Set([...out, ...into])].map((id) => {
      let detail = '引用本文'
      if (out.has(id)) detail = into.has(id) ? '相互引用' : '本文引用'
      return articleItem(id, detail)
    })
  }
  if (overview.value) {
    const topics = topTopics.filter((id) => matches(graph.topics[id].name)).map(topicItem)
    if (!words.value.length) return topics
    const articles = graph.articles.flatMap((entry, id) => {
      const tags = entry.topics.map((index) => graph.topics[index].name).join(' ')
      return matches(entry.title + ' ' + tags + ' ' + entry.description) ? [articleItem(id, tags)] : []
    })
    return [...topics, ...articles]
  }
  return currentTopic.value.articles
    .filter((id) => matches(graph.articles[id].title + ' ' + graph.articles[id].description))
    .map((id) => articleItem(id))
})
const visible = computed(() => directory.value.slice(page.value * pageSize.value, (page.value + 1) * pageSize.value))
const pages = computed(() => Math.max(1, Math.ceil(directory.value.length / pageSize.value)))
const matchingTopics = computed(() => {
  if (!words.value.length || !overview.value) return null
  return new Set(directory.value.flatMap((entry) =>
    entry.kind === 'topic' ? [entry.id] : graph.articles[entry.id].topics,
  ))
})

let renderer
function resetDirectory() {
  query.value = ''
  page.value = 0
  hovered.value = null
  renderer?.reset()
}

function showOverview() {
  topic.value = null
  article.value = null
  resetDirectory()
}

function showTopic(id) {
  topic.value = id
  article.value = null
  resetDirectory()
}

function showArticleLinks(id) {
  const tags = graph.articles[id].topics
  if (!tags.includes(topic.value)) topic.value = tags[0]
  article.value = id
  resetDirectory()
}

function activate(item, event) {
  if (!item || item.kind === 'root') return
  if (item.kind === 'topic') {
    if (!item.center) showTopic(item.id)
    return
  }
  const href = articleHref(item.id)
  if (event?.metaKey || event?.ctrlKey || event?.shiftKey) {
    window.open(href, '_blank', 'noopener')
  } else {
    void router.go(href)
  }
}

function changePage(step) {
  page.value += step
  hovered.value = null
}

const scene = computed(() => {
  const root = overview.value
    ? { kind: 'root', key: 'root', label: '全部标签', size: 23 }
    : { ...(currentArticle.value ? articleItem(article.value) : topicItem(topic.value)), size: 24 }
  const items = overview.value
    ? topTopics.map((id) => ({ ...topicItem(id), muted: matchingTopics.value !== null && !matchingTopics.value.has(id) }))
    : visible.value
  const layout = layoutKnowledgeBoard(root, items, columns.value, currentArticle.value ? 'reference' : 'branch')
  layout.dark = dark.value
  const hot = hovered.value
  if (!hot) return layout

  if (overview.value && hot.kind === 'topic') {
    const links = overviewLinks.filter(({ from, to }) => from === hot.id || to === hot.id).slice(0, 8)
    layout.edges.push(...links.map(({ from, to, count }) => ({
      from: 't' + from, to: 't' + to, count, kind: 'reference', highlighted: true,
    })))
  } else if (!overview.value && !currentArticle.value && hot.kind === 'article') {
    const related = new Set([...graph.articles[hot.id].links, ...incoming[hot.id]])
    const links = items.filter(({ id }) => related.has(id)).slice(0, 8)
    layout.edges.push(...links.map(({ key }) => ({
      from: hot.key, to: key, kind: 'reference', highlighted: true,
    })))
  }
  return layout
})

const sceneNodes = computed(() => new Map(scene.value.nodes.map((node) => [node.key, node])))
const boardStyle = computed(() => ({
  height: scene.value.height + 'px',
  '--label-width': scene.value.labelWidth + 'cqi',
}))
function labelPlacement(node) {
  const point = projections.value[node.key] ?? node
  return { 'label-left': !node.center && point.x + scene.value.labelWidth + 3 > 100 }
}

function projectedStyle(node) {
  const point = projections.value[node.key] ?? node
  return { '--x': point.x + '%', '--y': point.y + '%', '--dot-size': (point.size ?? node.size) + 'px' }
}

let observer
let themeObserver
let visibilityObserver
let cancelThreeStart
let frame
let mounted = false

function drawFlat() {
  const surface = flatCanvas.value
  if (!surface || !plot.value || renderer) return
  const { width, height } = plot.value.getBoundingClientRect()
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  surface.width = Math.round(width * scale)
  surface.height = Math.round(height * scale)
  const ctx = surface.getContext('2d')
  if (!ctx) return
  ctx.scale(scale, scale)
  for (const edge of scene.value.edges) {
    const from = sceneNodes.value.get(edge.from)
    const to = sceneNodes.value.get(edge.to)
    if (from?.muted || to?.muted) continue
    const points = edge.path ?? (from && to ? [from, to] : [])
    if (points.length < 2) continue
    const reference = edge.kind === 'reference'
    ctx.strokeStyle = reference ? (dark.value ? '#c5adde' : '#8065a0') : (dark.value ? '#72859c' : '#8795a5')
    ctx.lineWidth = edge.highlighted ? 1.6 : 1.15
    ctx.setLineDash(reference ? [6, 4] : [])
    ctx.beginPath()
    for (const [index, point] of points.entries()) {
      const x = width * point.x / 100
      const y = height * point.y / 100
      if (index === 0) ctx.moveTo(x, y)
      else if (!edge.path && reference) {
        ctx.quadraticCurveTo(width * (points[0].x + point.x) / 200, height * Math.min(points[0].y, point.y) / 100 - 32, x, y)
      } else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

function scheduleFlat() {
  if (!mounted || renderer || frame !== undefined) return
  frame = requestAnimationFrame(() => {
    frame = undefined
    drawFlat()
  })
}

function stopThree() {
  renderer?.dispose()
  renderer = undefined
  hasThree.value = false
  projections.value = {}
  scheduleFlat()
}

async function startThree() {
  cancelThreeStart = undefined
  if (!mounted) return
  visibilityObserver?.disconnect()

  try {
    const canvas = webglCanvas.value
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
    if (!context) return

    const { createKnowledgeScene } = await import('./knowledge-scene.mjs')
    if (!mounted || context.isContextLost()) return
    renderer = createKnowledgeScene(canvas, context, {
      onProject: (points) => {
        projections.value = points
        hasThree.value = true
      },
      onActivate: (key, event) => activate(sceneNodes.value.get(key), event),
      onHover: (key) => { hovered.value = sceneNodes.value.get(key) ?? null },
      onUnavailable: stopThree,
    })
    renderer.update(scene.value)
    renderer.setHovered(hovered.value?.key ?? null)
  } catch {
    if (mounted) stopThree()
  }
}

function queueThree() {
  if (cancelThreeStart) return
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(startThree, { timeout: 1000 })
    cancelThreeStart = () => window.cancelIdleCallback(id)
  } else {
    const id = window.setTimeout(startThree, 0)
    cancelThreeStart = () => window.clearTimeout(id)
  }
}

watch([query, pageSize], () => { page.value = 0; hovered.value = null })
watch(scene, (view) => {
  if (renderer) renderer.update(view)
  else scheduleFlat()
}, { flush: 'post' })
watch(() => hovered.value?.key, (key) => renderer?.setHovered(key ?? null))

onMounted(() => {
  mounted = true
  const updateBoard = () => {
    boardWidth.value = plot.value.clientWidth
    scheduleFlat()
  }
  observer = new ResizeObserver(updateBoard)
  observer.observe(plot.value)
  updateBoard()
  const updateTheme = () => { dark.value = document.documentElement.classList.contains('dark') }
  updateTheme()
  themeObserver = new MutationObserver(updateTheme)
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  scheduleFlat()

  if (typeof IntersectionObserver !== 'function') {
    queueThree()
    return
  }
  visibilityObserver = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) queueThree()
    else {
      cancelThreeStart?.()
      cancelThreeStart = undefined
    }
  })
  visibilityObserver.observe(plot.value)
})

onBeforeUnmount(() => {
  mounted = false
  stopThree()
  observer?.disconnect()
  themeObserver?.disconnect()
  visibilityObserver?.disconnect()
  cancelThreeStart?.()
  if (frame !== undefined) cancelAnimationFrame(frame)
})
</script>

<template>
  <main class="knowledge">
    <header class="knowledge-intro">
      <div>
        <h1>面试知识图谱</h1>
        <p>展开标签，点击文章节点阅读原文。</p>
      </div>
      <dl class="knowledge-stats">
        <div><dt>标签</dt><dd>{{ graph.topics.length }}</dd></div>
        <div><dt>文章</dt><dd>{{ graph.articles.length }}</dd></div>
        <div><dt>站内引用</dt><dd>{{ graph.referenceCount }}</dd></div>
      </dl>
    </header>

    <div class="workspace">
      <section class="map" aria-labelledby="knowledge-map-title">
        <header class="map-header">
          <div>
            <p v-if="currentArticle" class="map-category">{{ currentTopic.name }}</p>
            <h2 id="knowledge-map-title">{{ title }}</h2>
          </div>
          <div v-if="hasThree || !overview" class="map-actions">
            <button v-if="currentArticle" type="button" @click="showTopic(topic)">返回标签</button>
            <button v-if="!overview" type="button" @click="showOverview">标签总览</button>
            <div v-if="hasThree" class="camera-actions" role="group" aria-label="图谱视角">
              <button type="button" aria-label="缩小图谱" title="缩小图谱" @click="renderer?.zoom(-1)">−</button>
              <button type="button" aria-label="放大图谱" title="放大图谱" @click="renderer?.zoom(1)">+</button>
              <button type="button" @click="renderer?.reset()">重置视角</button>
            </div>
          </div>
        </header>

        <div ref="plot" class="plot" :class="{ three: hasThree }" :style="boardStyle">
          <canvas v-show="!hasThree" ref="flatCanvas" aria-hidden="true" />
          <canvas ref="webglCanvas" class="webgl-canvas" aria-hidden="true" />
          <component
            :is="node.kind === 'article' ? 'a' : node.center ? 'span' : 'button'"
            v-for="node in scene.nodes"
            :key="node.key"
            :type="node.kind === 'topic' && !node.center ? 'button' : undefined"
            :href="node.kind === 'article' ? articleHref(node.id) : undefined"
            class="node"
            :class="[node.kind, labelPlacement(node), {
              center: node.center, muted: node.muted, hovered: hovered?.key === node.key,
              offscreen: projections[node.key]?.visible === false,
            }]"
            :style="projectedStyle(node)"
            :aria-label="node.center && node.kind === 'topic' ? undefined : node.label"
            :tabindex="projections[node.key]?.visible === false ? -1 : undefined"
            :title="node.label"
            @pointerenter="hovered = node"
            @pointerleave="hovered = null"
            @focus="hovered = node"
            @blur="hovered = null"
            @click="node.kind === 'topic' && !node.center && showTopic(node.id)"
          >
            <span class="dot" aria-hidden="true" />
            <span class="node-label">{{ node.label }}</span>
          </component>
          <div v-if="hovered && sceneNodes.has(hovered.key)" class="plot-tooltip" aria-hidden="true">{{ hovered.label }}</div>
        </div>

        <footer class="map-legend" aria-label="图例">
          <span><i class="key-topic" />标签</span>
          <span v-if="!overview"><i class="key-article" />文章</span>
          <span><i class="key-link" />标签归属</span>
          <span><i class="key-reference" />站内引用</span>
          <span v-if="hasThree" class="map-hint">拖动旋转，Ctrl 或 ⌘ 配合滚轮缩放</span>
        </footer>
      </section>

      <aside class="map-sidebar" tabindex="0" aria-label="知识图谱右侧导航">
        <TagCloud :topics="graph.topics" :selected="topic" @select="showTopic" />
        <section class="directory" aria-label="知识导航">
          <header class="directory-header">
            <h2>知识导航</h2>
            <a :href="withBase('/posts/')">全部文章</a>
          </header>

          <div v-if="currentArticle" class="article-detail">
            <p class="article-topic">{{ currentTopic.name }}</p>
            <h3>{{ currentArticle.title }}</h3>
            <p v-if="currentArticle.description" class="description">{{ currentArticle.description }}</p>
            <a class="read-article" :href="articleHref(article)">阅读全文</a>
          </div>

          <div v-else class="search">
            <label class="sr-only" for="knowledge-search">{{ overview ? '搜索标签或文章' : '搜索标签内文章' }}</label>
            <span class="search-icon" aria-hidden="true" />
            <input
              id="knowledge-search"
              v-model="query"
              type="search"
              :placeholder="overview ? '搜索标签或文章' : '搜索标签内文章'"
              @keydown.enter="words.length && activate(visible[0], $event)"
              @keydown.esc="query = ''"
            >
          </div>

          <nav class="directory-list" :aria-label="listTitle">
            <div class="list-heading"><h3>{{ listTitle }}</h3><span aria-live="polite">{{ directory.length }} 项</span></div>
            <ul v-if="visible.length">
              <li v-for="item in visible" :key="item.key" class="directory-row">
                <component
                  :is="item.kind === 'article' ? 'a' : 'button'"
                  :type="item.kind === 'topic' ? 'button' : undefined"
                  :href="item.kind === 'article' ? articleHref(item.id) : undefined"
                  class="directory-item"
                  :class="{ current: hovered?.key === item.key }"
                  :title="item.label"
                  @pointerenter="hovered = item"
                  @pointerleave="hovered = null"
                  @focus="hovered = item"
                  @blur="hovered = null"
                  @click="item.kind === 'topic' && showTopic(item.id)"
                >
                  <span class="item-dot" :class="item.kind" />
                  <span class="item-title">{{ item.label }}</span>
                  <span v-if="item.detail" class="item-detail">{{ item.detail }}</span>
                </component>
                <button
                  v-if="item.kind === 'article'"
                  type="button"
                  class="relation-action"
                  :aria-label="'查看' + item.label + '的引用'"
                  @click="showArticleLinks(item.id)"
                >引用</button>
              </li>
            </ul>
            <p v-else class="empty">{{ currentArticle ? '这篇文章暂无站内引用关系。' : '没有匹配项。' }}</p>
          </nav>
          <div v-if="pages > 1" class="pagination" aria-label="目录分页">
            <button type="button" :disabled="page === 0" @click="changePage(-1)">上一页</button>
            <span aria-live="polite">{{ page + 1 }} / {{ pages }}</span>
            <button type="button" :disabled="page + 1 === pages" @click="changePage(1)">下一页</button>
          </div>
        </section>
      </aside>
    </div>
  </main>
</template>

<style scoped src="./knowledge-graph.css"></style>
