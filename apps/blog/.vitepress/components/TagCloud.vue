<script setup>
import { computed, useId } from 'vue'

const props = defineProps({
  topics: { type: Array, required: true },
  selected: { type: Number, default: null },
})
const emit = defineEmits(['select'])
const headingId = useId()

const words = computed(() => {
  const largest = Math.max(1, ...props.topics.map(({ articles }) => articles.length))

  return props.topics.map(({ name, articles }, index) => {
    const count = articles.length
    const weight = Math.sqrt(count / largest)

    return {
      name,
      index,
      count,
      prominent: weight >= .56,
      style: {
        '--word-size': (.87 + weight * .72).toFixed(2) + 'rem',
        '--word-weight': Math.round(490 + weight * 225),
      },
    }
  })
})
</script>

<template>
  <section class="tag-cloud" :aria-labelledby="headingId">
    <header>
      <h2 :id="headingId">标签词云</h2>
      <p>字号反映文章数量。</p>
    </header>

    <ul v-if="words.length" class="cloud-words">
      <li v-for="word in words" :key="word.name">
        <button
          type="button"
          :class="{ prominent: word.prominent }"
          :style="word.style"
          :aria-label="word.name + '，' + word.count + ' 篇文章'"
          :aria-pressed="selected === word.index"
          :title="word.name + ' · ' + word.count + ' 篇'"
          @click="emit('select', word.index)"
        >{{ word.name }}</button>
      </li>
    </ul>
    <p v-else class="cloud-empty">暂无标签。</p>
  </section>
</template>

<style scoped>
.tag-cloud {
  min-width: 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 18px;
  background: var(--graph-panel, var(--vp-c-bg));
  padding: 17px;
}

.tag-cloud h2 {
  font-size: 1.05rem;
  font-weight: 680;
}

.tag-cloud p {
  margin-top: 3px;
  color: var(--vp-c-text-2);
  font-size: .82rem;
}

.cloud-words {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: center;
  gap: 2px 4px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}

.cloud-words li { max-width: 100%; }

.cloud-words button {
  min-width: 27px;
  min-height: 28px;
  max-width: 100%;
  border-radius: 6px;
  padding: 1px 4px;
  color: var(--vp-c-text-1);
  font-size: var(--word-size);
  font-weight: var(--word-weight);
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.cloud-words button.prominent { color: var(--graph-accent, var(--vp-c-brand-1)); }

.cloud-words button:is(:hover, [aria-pressed='true']) {
  color: var(--graph-accent, var(--vp-c-brand-1));
  background: var(--graph-accent-soft, var(--vp-c-brand-soft));
}

.cloud-words button[aria-pressed='true'] { box-shadow: inset 0 0 0 1px currentColor; }

.cloud-words button:focus-visible {
  outline: 2px solid var(--graph-accent, var(--vp-c-brand-1));
  outline-offset: 1px;
}

.tag-cloud .cloud-empty { margin-top: 10px; }

@media (max-width: 560px) {
  .tag-cloud { padding: 14px; }
  .cloud-words { gap: 3px; }
  .cloud-words button { min-height: 31px; padding-inline: 5px; }
}
</style>
