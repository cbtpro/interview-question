import { useData, withBase, type Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { defineComponent, h } from 'vue'
import { normalizePostTags } from '../postMetadata.mts'
import ArticleImageGallery from './ArticleImageGallery.vue'
import ArticleOutline from './ArticleOutline.vue'
import ReadingProgress from './ReadingProgress.vue'
import SiteSearch from './SiteSearch.vue'
import StudyCelebration from './StudyCelebration.vue'
import StudyPathLinks from './StudyPathLinks.vue'
import './reading-outline.css'

const Layout = defineComponent({
  setup() {
    const { frontmatter } = useData()

    return () => h(DefaultTheme.Layout, null, {
      'layout-bottom': () => h(StudyCelebration),
      'nav-bar-content-before': () => h(SiteSearch),
      'doc-top': () => h(ArticleOutline),
      'aside-top': () => h('div', { id: 'article-outline-desktop' }),
      'doc-before': () => {
        const tags = normalizePostTags(frontmatter.value.tags)
        const tagList = tags.length ? h('nav', { class: 'article-tags', 'aria-label': '文章标签' }, tags.map((tag) =>
          h('a', { key: tag, href: withBase('/posts/?tag=' + encodeURIComponent(tag)) }, tag),
        )) : null
        return [tagList, h(ReadingProgress)]
      },
      'doc-after': () => [h(StudyPathLinks), h(ArticleImageGallery)],
    })
  },
})

export default { extends: DefaultTheme, Layout } satisfies Theme
