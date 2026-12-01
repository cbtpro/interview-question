import { fileURLToPath } from 'node:url'
import { createContentLoader, createMarkdownRenderer } from 'vitepress'
import { postMetadata } from './postMetadata.mts'

const origin = 'https://knowledge.local'
const srcDir = fileURLToPath(new URL('../', import.meta.url))

function pageKey(path: string) {
  return path.replace(/\/index(?:\.(?:md|html))?$/, '/').replace(/\.(?:md|html)$/, '').replace(/\/$/, '')
}

function referenceKey(href: string, current: URL) {
  if (!href || /^(?:#|\/\/|[a-z][\w+.-]*:)/i.test(href)) return
  try {
    const target = new URL(href, current)
    if (target.origin === origin) return pageKey(decodeURIComponent(target.pathname))
  } catch {
    // Invalid paths cannot refer to an article.
  }
}

export default createContentLoader('posts/**/*.md', {
  includeSrc: true,
  async transform(raw) {
    const markdown = await createMarkdownRenderer(srcDir)
    const posts = raw
      .filter(({ url }) => url !== '/posts/')
      .map((entry) => ({ ...postMetadata(entry), src: entry.src ?? '' }))
      .sort((a, b) => a.title.localeCompare(b.title, 'zh-CN') || a.url.localeCompare(b.url))

    const topics = [...new Set(posts.flatMap(({ tags }) => tags))]
      .sort((a, b) => a.localeCompare(b, 'zh-CN'))
      .map((name) => ({ name, articles: [] as number[] }))
    const topicIds = new Map(topics.map(({ name }, index) => [name, index]))
    const articleTopics = posts.map(({ tags }) => tags.map((tag) => topicIds.get(tag)!))
    const articleIds = new Map(posts.map(({ url }, index) => [pageKey(url), index]))
    const topicPairs = new Map<string, { from: number; to: number; count: number }>()
    let referenceCount = 0

    const articles = posts.map(({ url, title, description, src }, index) => {
      const memberships = articleTopics[index]
      for (const tag of memberships) topics[tag].articles.push(index)
      const current = new URL(url.split('/').map(encodeURIComponent).join('/'), origin)
      const links = new Set<number>()

      function addReference(href: string) {
        const key = referenceKey(href, current)
        const target = key === undefined ? undefined : articleIds.get(key)
        if (target !== undefined && target !== index) links.add(target)
      }

      function scan(tokens: ReturnType<typeof markdown.parse>) {
        for (const token of tokens) {
          if (token.type === 'link_open') {
            addReference(token.attrGet('href') ?? '')
          } else if (token.type === 'html_inline' || token.type === 'html_block') {
            const anchors = token.content.matchAll(/<a\b[^>]*?\s+href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)
            for (const [, doubleQuoted, singleQuoted] of anchors) {
              addReference(doubleQuoted ?? singleQuoted)
            }
          }
          if (token.children) scan(token.children)
        }
      }

      scan(markdown.parse(src, { path: url, relativePath: url.slice(1) }))
      referenceCount += links.size
      for (const target of links) {
        const pairs = new Set<string>()
        for (const tag of memberships) {
          for (const other of articleTopics[target]) {
            if (tag === other) continue
            const from = Math.min(tag, other)
            const to = Math.max(tag, other)
            const pair = `${from}:${to}`
            if (pairs.has(pair)) continue
            pairs.add(pair)
            const currentPair = topicPairs.get(pair)
            if (currentPair) currentPair.count++
            else topicPairs.set(pair, { from, to, count: 1 })
          }
        }
      }
      return { url, title, description, topics: memberships, links: [...links] }
    })

    return { topics, articles, topicLinks: [...topicPairs.values()], referenceCount }
  },
})
