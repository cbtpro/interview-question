import { useData, withBase, type Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { defineComponent, h } from 'vue'
import { normalizePostTags } from '../postMetadata.mts'
import ArticleImageGallery from './ArticleImageGallery.vue'
import ArticleOutline from './ArticleOutline.vue'
import './reading-outline.css'

const Layout = defineComponent({
  setup() {
    const { frontmatter } = useData()

    return () => h(DefaultTheme.Layout, null, {
      'doc-top': () => h(ArticleOutline),
      'aside-top': () => h('div', { id: 'article-outline-desktop' }),
      'doc-before': () => {
        const tags = normalizePostTags(frontmatter.value.tags)
        if (!tags.length) return null
        return h('nav', { class: 'article-tags', 'aria-label': '文章标签' }, tags.map((tag) =>
          h('a', { key: tag, href: withBase('/posts/?tag=' + encodeURIComponent(tag)) }, tag),
        ))
      },
      'doc-after': () => h(ArticleImageGallery),
    })
  },
})

export default { extends: DefaultTheme, Layout } satisfies Theme
