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
defineProps<{ nodes: OutlineNode[]; activeId: string }>()
</script>

<template>
  <ul class="article-outline-list">
    <li v-for="node in nodes" :key="node.id">
      <a
        class="article-outline-link"
        :href="'#' + encodeURIComponent(node.id)"
        :data-outline-id="node.id"
        :aria-current="node.id === activeId ? 'location' : undefined"
      >{{ node.title }}</a>
      <ArticleOutlineList
        v-if="node.children.length"
        :nodes="node.children"
        :active-id="activeId"
      />
    </li>
  </ul>
</template>
