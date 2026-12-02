import { writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { SiteConfig } from 'vitepress'
import legacyPostSlugs from './legacy-post-slugs.json'

const redirects = new Map(Object.entries(legacyPostSlugs))

export async function writeLegacyPostRedirects(config: SiteConfig) {
  for (const [previous, current] of redirects) {
    const target = './' + encodeURIComponent(current) + (config.cleanUrls ? '' : '.html')
    const html = `<!doctype html>
<html lang="zh-CN"><meta charset="utf-8"><title>文章已迁移</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${target}">
<script>location.replace(${JSON.stringify(target)} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${target}">
<a href="${target}">前往文章</a></html>`
    await writeFile(join(config.outDir, 'posts', previous + '.html'), html)
  }
}

type Plugin = Extract<NonNullable<NonNullable<SiteConfig['vite']>['plugins']>[number], { name: string }>

export function legacyPostRedirectsDevelopment(): Plugin {
  return {
    name: 'blog:legacy-post-redirects',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(server.config.base + 'posts/', (request, response, next) => {
        const url = request.url ?? ''
        const match = /^\/([^/?]+?)(?:\.html)?(\?.*)?$/.exec(url)
        if (!match) return next()
        let slug: string
        try {
          slug = decodeURIComponent(match[1])
        } catch {
          return next()
        }
        const target = redirects.get(slug)
        if (!target) return next()
        response.writeHead(302, { Location: './' + encodeURIComponent(target) + '.html' + (match[2] ?? '') })
        response.end()
      })
    },
  }
}
