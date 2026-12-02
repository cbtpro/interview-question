<script setup>
import { select } from 'd3-selection'
import { curveBasis, line } from 'd3-shape'
import { zoom, zoomIdentity } from 'd3-zoom'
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
const legendList = ref(null)
const legendHeight = ref(34)
const guide = ref(null)
const viewport = ref(null)
const view = shallowRef(zoomIdentity)
const panning = ref(false)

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
const mapLabel = computed(() => currentArticle.value ? currentArticle.value.title + '的引用图谱' : currentTopic.value?.name ?? '面试知识图谱')
const numberFormat = new Intl.NumberFormat('zh-CN')
const legend = computed(() => {
  if (overview.value) return [
    ['root', '总览起点'], ['topic', '标签'], ['link', '标签分支'], ['reference', '跨标签引用'],
  ]
  if (currentArticle.value) return [
    ['article', '文章'], ...(directory.value.length ? [['reference', '文章引用']] : []),
  ]
  return [
    ['topic', '标签'], ...(visible.value.length ? [['article', '文章'], ['link', '标签归属'], ['reference', '文章引用']] : []),
  ]
})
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

function resetDirectory() {
  if (guide.value) guide.value.open = false
  query.value = ''
  page.value = 0
  hovered.value = null
  resetView()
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

function closeGuide(event) {
  if (!guide.value?.open) return
  const keyboard = event.type === 'keydown'
  if (!keyboard && guide.value.contains(event.target)) return
  guide.value.open = false
  if (keyboard) guide.value.querySelector('summary')?.focus()
}

function changePage(step) {
  page.value += step
  hovered.value = null
  resetView()
}

const graphLayout = computed(() => {
  const root = overview.value
    ? { kind: 'root', key: 'root', label: '全部标签', size: 23 }
    : { ...(currentArticle.value ? articleItem(article.value) : topicItem(topic.value)), size: 24 }
  const items = overview.value
    ? topTopics.map((id) => ({ ...topicItem(id), muted: matchingTopics.value !== null && !matchingTopics.value.has(id) }))
    : visible.value
  return layoutKnowledgeBoard(root, items, columns.value, currentArticle.value ? 'reference' : 'branch', legendHeight.value)
})

const graphNodes = computed(() => new Map(graphLayout.value.nodes.map((node) => [node.key, node])))
const referenceEdges = computed(() => {
  const hot = hovered.value
  if (overview.value && hot?.kind === 'topic') {
    return overviewLinks.filter(({ from, to }) => from === hot.id || to === hot.id).slice(0, 8)
      .map(({ from, to }) => ({ from: 't' + from, to: 't' + to }))
  }
  if (!overview.value && !currentArticle.value && hot?.kind === 'article') {
    const related = new Set([...graph.articles[hot.id].links, ...incoming[hot.id]])
    return visible.value.filter(({ id }) => related.has(id)).slice(0, 8).map(({ key }) => ({ from: hot.key, to: key }))
  }
  return []
})

const edgePaths = computed(() => {
  const { height, edges } = graphLayout.value
  const branch = line().x(({ x }) => x * boardWidth.value / 100).y(({ y }) => y * height / 100)
  const curve = line().x(branch.x()).y(branch.y()).curve(curveBasis)
  const paths = edges.flatMap(({ from, to, path, kind }, index) => {
    if (graphNodes.value.get(from)?.muted || graphNodes.value.get(to)?.muted) return []
    return [{ key: 'branch-' + index, kind, d: branch(path) }]
  })
  for (const { from, to } of referenceEdges.value) {
    const start = graphNodes.value.get(from)
    const end = graphNodes.value.get(to)
    if (!start || !end || start.muted || end.muted) continue
    const apex = { x: (start.x + end.x) / 2, y: Math.min(start.y, end.y) - 4000 / height }
    paths.push({ key: from + ':' + to, kind: 'reference', highlighted: true, d: curve([start, apex, end]) })
  }
  return paths
})

const boardStyle = computed(() => ({
  height: graphLayout.value.height + 'px',
  '--label-width': graphLayout.value.labelWidth + 'cqi',
  '--legend-height': legendHeight.value + 'px',
}))

function focusNode(node, event) {
  hovered.value = node
  if (view.value.k === 1 || !event.currentTarget.matches(':focus-visible')) return
  const bounds = viewport.value.getBoundingClientRect()
  const label = event.currentTarget.querySelector('.node-label').getBoundingClientRect()
  const margin = 12
  const dx = Math.max(0, bounds.left + margin - label.left) + Math.min(0, bounds.right - margin - label.right)
  const dy = Math.max(0, bounds.top + margin - label.top) + Math.min(0, bounds.bottom - margin - label.bottom)
  if (dx || dy) zoomTarget.call(zoomBehavior.translateBy, dx / view.value.k, dy / view.value.k)
}

const maxZoom = 3
let zoomTarget
let observer
const zoomBehavior = zoom()
  .extent(() => [[0, 0], [boardWidth.value, graphLayout.value.height]])
  .scaleExtent([1, maxZoom])
  .clickDistance(5)
  .filter((event) => {
    if (event.type === 'wheel') return event.ctrlKey || event.metaKey
    return view.value.k > 1 && !event.button && !event.ctrlKey && !event.target.closest('button, a')
  })
  .on('start', ({ sourceEvent }) => { panning.value = sourceEvent?.type === 'mousedown' })
  .on('zoom', ({ transform }) => { view.value = transform })
  .on('end', () => { panning.value = false })

function changeZoom(direction) {
  zoomTarget?.call(zoomBehavior.scaleBy, 1.25 ** direction)
}

function resetView() {
  zoomTarget?.call(zoomBehavior.transform, zoomIdentity)
}

watch([query, pageSize], () => {
  page.value = 0
  hovered.value = null
  resetView()
})
watch([boardWidth, () => graphLayout.value.height], ([width, height]) => {
  zoomBehavior.translateExtent([[0, 0], [width, height]])
  resetView()
})

onMounted(() => {
  const updateBoard = () => {
    boardWidth.value = Math.max(1, plot.value.clientWidth)
    legendHeight.value = legendList.value.offsetHeight
  }
  observer = new ResizeObserver(updateBoard)
  observer.observe(plot.value)
  observer.observe(legendList.value)
  updateBoard()
  zoomBehavior.translateExtent([[0, 0], [boardWidth.value, graphLayout.value.height]])
  zoomTarget = select(viewport.value).call(zoomBehavior).on('dblclick.zoom', null)
})

onBeforeUnmount(() => {
  zoomTarget?.on('.zoom', null)
  observer?.disconnect()
})
</script>

<template>
  <main class="knowledge">
    <header class="knowledge-intro">
      <div>
        <h1>面试知识图谱</h1>
        <p>按标签浏览面试题，沿引用关系查找相关文章。</p>
      </div>
      <dl class="knowledge-stats" aria-label="知识库统计">
        <div><dt>标签</dt><dd>{{ numberFormat.format(graph.topics.length) }}</dd></div>
        <div><dt>文章</dt><dd>{{ numberFormat.format(graph.articles.length) }}</dd></div>
        <div><dt>站内引用</dt><dd>{{ numberFormat.format(graph.referenceCount) }}</dd></div>
      </dl>
    </header>

    <div class="workspace">
      <section class="map" :aria-label="mapLabel">
        <div ref="plot" class="plot" :style="boardStyle"
          @pointerdown.capture="closeGuide" @keydown.esc="closeGuide">
          <nav v-if="!overview" class="map-navigation" aria-label="图谱导航">
            <button v-if="currentArticle" type="button" @click="showTopic(topic)">返回标签</button>
            <button type="button" @click="showOverview">返回总览</button>
          </nav>
          <div class="zoom-actions" role="group" aria-label="图谱视图">
            <button type="button" aria-label="缩小图谱" title="缩小图谱" :disabled="view.k <= 1" @click="changeZoom(-1)">−</button>
            <button type="button" aria-label="放大图谱" title="放大图谱" :disabled="view.k >= maxZoom" @click="changeZoom(1)">+</button>
            <button type="button" aria-label="重置视图" title="重置视图" :disabled="view.k === 1" @click="resetView()">
              <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3.5 10a8.5 8.5 0 1 1 .8 6M3.5 4.5V10H9"/>
              </svg>
            </button>
          </div>
          <div ref="viewport" class="graph-viewport" :class="{ zoomed: view.k > 1, panning }">
            <div class="graph-world" :style="{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }">
              <svg class="graph-edges" :viewBox="`0 0 ${boardWidth} ${graphLayout.height}`" preserveAspectRatio="none" aria-hidden="true">
                <path v-for="edge in edgePaths" :key="edge.key" :d="edge.d" :class="[edge.kind, { highlighted: edge.highlighted }]" />
              </svg>
              <component
                :is="node.kind === 'article' ? 'a' : node.center ? 'span' : 'button'"
                v-for="node in graphLayout.nodes"
                :key="node.key"
                :type="node.kind === 'topic' && !node.center ? 'button' : undefined"
                :href="node.kind === 'article' ? articleHref(node.id) : undefined"
                class="node"
                :class="[node.kind, { 'label-left': !node.center && node.x + graphLayout.labelWidth + 3 > 100 }, {
                  center: node.center, muted: node.muted, hovered: hovered?.key === node.key,
                }]"
                :style="{ '--x': node.x + '%', '--y': node.y + '%', '--dot-size': node.size + 'px' }"
                :aria-label="node.center && node.kind === 'topic' ? undefined : node.label"
                :title="node.label"
                @pointerenter="hovered = node"
                @pointerleave="hovered = null"
                @focus="focusNode(node, $event)"
                @blur="hovered = null"
                @click="node.kind === 'topic' && !node.center && showTopic(node.id)"
              >
                <span class="dot" aria-hidden="true" />
                <span class="node-label">{{ node.label }}</span>
              </component>
            </div>
          </div>
          <div v-if="hovered && graphNodes.has(hovered.key)" class="plot-tooltip" aria-hidden="true">{{ hovered.label }}</div>
          <ul ref="legendList" class="map-legend" aria-label="图例">
            <li v-for="[key, label] in legend" :key="key"><i :class="'key-' + key" aria-hidden="true" />{{ label }}</li>
          </ul>
          <details ref="guide" class="map-help">
            <summary>读图说明</summary>
            <div class="map-help-body">
              <p v-if="overview">标签节点越大，收录的文章越多。点击标签可展开文章。</p>
              <p v-if="overview">将指针移到标签上，或用 Tab 聚焦标签，可查看引用最多的 8 组跨标签关系。</p>
              <p v-else-if="currentArticle">虚线连接当前文章和有引用关系的文章。引用方向列在知识导航中。</p>
              <p v-else>点击文章打开原文。聚焦文章可查看当前页的引用连线，在知识导航中点“引用”可查看完整关系。</p>
              <p>用加减按钮缩放。放大后可拖动空白处平移，也可按住 Ctrl 或 ⌘ 配合滚轮缩放。</p>
            </div>
          </details>
        </div>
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
