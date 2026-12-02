import { defineConfig } from 'vitepress'
import { installArticleImageDimensions } from './article-image-dimensions.mts'
import { codeGrammars } from './code-grammars.mts'
import { installCodeHighlighting } from './code-highlighting.mts'
import { legacyPostRedirectsDevelopment, writeLegacyPostRedirects } from './legacy-post-redirects.mts'
import { buildSiteSearch, siteSearchDevelopment } from './site-search.mts'

const base = (process.env.PAGES_BASE_PATH || '').replace(/\/+$/, '') + '/'

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: '面试笔记',
  description: '整理技术面试中常见的问题和解题思路。',
  head: [['link', { rel: 'icon', href: base + 'favicon.ico' }]],
  async buildEnd(config) {
    await buildSiteSearch(config)
    await writeLegacyPostRedirects(config)
  },
  transformHtml(html) {
    // VitePress adds hints for dynamic imports. These features schedule their own imports.
    return html.replace(/<link rel="(?:modulepreload|prefetch)" href="[^"]*\/chunks\/(?:knowledge-scene|three-core|three-webgl|SearchDialog)\.[\w-]+\.js">/g, '')
  },
  markdown: {
    languages: codeGrammars,
    defaultHighlightLang: 'code',
    config(markdown) {
      installCodeHighlighting(markdown)
      installArticleImageDimensions(markdown)
    },
  },
  vite: {
    plugins: [siteSearchDevelopment(), legacyPostRedirectsDevelopment(), {
      name: 'blog:three-chunks',
      apply: 'build',
      outputOptions(output) {
        // VitePress supplies the client framework and theme chunks before Rollup runs.
        const defaultChunks = output.manualChunks
        if (typeof defaultChunks !== 'function') return
        return {
          ...output,
          manualChunks(id, context) {
            const path = id.replaceAll('\\', '/')
            if (path.endsWith('/three/build/three.core.js')) return 'three-core'
            if (path.endsWith('/three/build/three.module.js')) return 'three-webgl'
            return defaultChunks(id, context)
          },
        }
      },
    }],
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
    outline: false,
    returnToTopLabel: '返回顶部',
    darkModeSwitchLabel: '主题',
  },
})
