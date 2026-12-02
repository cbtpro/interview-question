import { readFile } from 'node:fs/promises'
import { extname, isAbsolute, join, relative } from 'node:path'
import { close, createIndex, type PagefindIndex } from 'pagefind'
import { createContentLoader, createMarkdownRenderer, resolveConfig, type SiteConfig } from 'vitepress'

const bundleDirectory = 'pagefind'
const indexOptions = {
  rootSelector: '.vp-doc',
  excludeSelectors: ['.header-anchor', '.line-numbers-wrapper', 'button.copy', 'span.lang'],
  includeCharacters: '._+#',
}
const contentTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
}

type VitePlugins = NonNullable<NonNullable<SiteConfig['vite']>['plugins']>
type VitePlugin = Extract<VitePlugins[number], { name: string }>

function isArticle(path: string) {
  return path.startsWith('posts/') && path.endsWith('.md') && path !== 'posts/index.md'
}

function assertIndexed(errors: string[], action: string) {
  if (errors.length > 0) throw new Error(`Pagefind ${action}: ${errors.join('\n')}`)
}

async function withIndex<T>(task: (index: PagefindIndex) => Promise<T>) {
  const { index, errors } = await createIndex(indexOptions)
  assertIndexed(errors, 'could not create index')
  if (!index) throw new Error('Pagefind did not create an index')
  try {
    return await task(index)
  } finally {
    await index.deleteIndex()
  }
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]!)
}

async function indexArticles(index: PagefindIndex, config: SiteConfig, development = false) {
  const pages = config.pages.filter(isArticle).sort()
  const sources = pages.map(page => join(config.srcDir, page))
  const loader = createContentLoader('posts/**/*.md', { includeSrc: development })
  const entries = await loader.load(sources)
  const markdown = development && await createMarkdownRenderer(config.srcDir, config.markdown, config.site.base)

  for (let start = 0; start < entries.length; start += 32) {
    await Promise.all(entries.slice(start, start + 32).map(async (entry, offset) => {
      if (entry.frontmatter.search === false) return
      const source = pages[start + offset]
      const output = config.rewrites.map[source] ?? source
      const htmlPath = output.replace(/\.md$/, '.html')
      const url = '/' + output.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, config.cleanUrls ? '' : '.html')
        .split('/').map(encodeURIComponent).join('/')

      const content = markdown
        ? `<html lang="${escapeHtml(config.site.lang)}"><head><title>${escapeHtml(String(entry.frontmatter.title ?? url))}</title></head><body><main class="vp-doc">${markdown.render(entry.src ?? '', {
          path: sources[start + offset], relativePath: source, cleanUrls: config.cleanUrls,
        })}</main></body></html>`
        : await readFile(join(config.outDir, htmlPath), 'utf8')

      const { errors } = await index.addHTMLFile({ url, content })
      assertIndexed(errors, `could not index ${source}`)
    }))
  }
}

export async function buildSiteSearch(config: SiteConfig) {
  try {
    await withIndex(async (index) => {
      await indexArticles(index, config)
      const { errors } = await index.writeFiles({ outputPath: join(config.outDir, bundleDirectory) })
      assertIndexed(errors, 'could not write index')
    })
  } finally {
    await close()
  }
}

export function siteSearchDevelopment(): VitePlugin {
  return {
    name: 'blog:site-search',
    apply: 'serve',
    configureServer(server) {
      let files: Promise<Map<string, Uint8Array>> | undefined
      const prefix = server.config.base + bundleDirectory + '/'

      async function generate() {
        const config = await resolveConfig(server.config.root)
        config.site.base = server.config.base
        return withIndex(async (index) => {
          await indexArticles(index, config, true)
          const { errors, files } = await index.getFiles()
          assertIndexed(errors, 'could not read index')
          return new Map(files.map(file => [file.path, file.content]))
        })
      }

      server.watcher.on('all', (event, path) => {
        if (event !== 'add' && event !== 'change' && event !== 'unlink') return
        const file = relative(server.config.root, path).replace(/\\/g, '/')
        if (!files || isAbsolute(file) || !isArticle(file)) return
        files = undefined
        server.ws.send({ type: 'custom', event: 'site-search:invalidate', data: {} })
      })

      server.middlewares.use(async (request, response, next) => {
        const path = request.url?.split('?', 1)[0]
        if (!path?.startsWith(prefix)) return next()
        response.setHeader('Cache-Control', 'no-store')
        const filename = path.slice(prefix.length)
        const generation = files ??= generate()
        try {
          const content = (await generation).get(filename)
          if (!content) {
            response.statusCode = 404
            response.end()
            return
          }
          response.setHeader('Content-Type', contentTypes[extname(filename)] ?? 'application/octet-stream')
          response.end(content)
        } catch (error) {
          if (files === generation) files = undefined
          server.config.logger.error(String(error))
          response.statusCode = 500
          response.end('Site search index unavailable')
        }
      })
    },
  }
}
