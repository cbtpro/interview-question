import { defineConfig } from 'vitepress'
import { installArticleImageDimensions } from './article-image-dimensions.mts'
import { codeGrammars } from './code-grammars.mts'
import { installCodeHighlighting } from './code-highlighting.mts'

export default defineConfig({
  lang: 'zh-CN',
  title: '面试笔记',
  description: '整理技术面试中常见的问题和解题思路。',
  head: [['link', { rel: 'icon', href: '/favicon.ico' }]],
  markdown: {
    languages: codeGrammars,
    defaultHighlightLang: 'code',
    config(markdown) {
      installCodeHighlighting(markdown)
      installArticleImageDimensions(markdown)
    },
  },
  vite: {
    server: {
      watch: { ignored: ['**/.vitepress/dist', '**/.vitepress/dist/**'] },
    },
  },
  themeConfig: {
    nav: [
      { text: '首页', link: '/' },
      { text: '文章', link: '/posts/', activeMatch: '^/posts/' },
      { text: '学习路径', link: '/#study-paths' },
      { text: '学习日历', link: '/#study-calendar' },
    ],
    search: { provider: 'local' },
    outline: false,
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '主题',
  },
})
