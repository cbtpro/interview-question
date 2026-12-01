<script lang="ts">
export interface OutlineNode {
  id: string
  level: number
  title: string
  element: HTMLElement
  children: OutlineNode[]
}
</script>

<script setup lang="ts">
withDefaults(defineProps<{
  nodes: OutlineNode[]
  currentId: string
  activeIds: Set<string>
  lastId: string
  depth?: number
  label?: string
}>(), { depth: 0 })
</script>

<template>
  <ol class="article-outline-list" :class="{ 'article-outline-list--root': depth === 0 }" :aria-label="label">
    <li v-for="node in nodes" :key="node.id">
      <a
        class="article-outline-link"
        :href="'#' + encodeURIComponent(node.id)"
        :data-outline-id="node.id"
        :data-depth="depth"
        :data-active="activeIds.has(node.id) ? '' : undefined"
        :data-last="node.id === lastId ? '' : undefined"
        :aria-current="node.id === currentId ? 'location' : undefined"
      >{{ node.title }}</a>
      <ArticleOutlineList
        v-if="node.children.length"
        :nodes="node.children"
        :current-id="currentId"
        :active-ids="activeIds"
        :last-id="lastId"
        :depth="depth + 1"
        :label="node.title"
      />
    </li>
  </ol>
</template>
