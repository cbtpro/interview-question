import { readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { MarkdownRenderer } from 'vitepress'
import probeSize from 'probe-image-size/sync.js'

const mediaPrefix = '/media/'
const mediaDirectory = resolve(fileURLToPath(new URL('../public/media/', import.meta.url)))
type Dimensions = [width: number, height: number]

export function installArticleImageDimensions(markdown: MarkdownRenderer) {
  const original = markdown.renderer.rules.image
  if (!original) return
  const cache = new Map<string, Dimensions | null>()

  function dimensions(src: string): Dimensions | null {
    if (!src.startsWith(mediaPrefix)) return null
    try {
      const pathname = decodeURIComponent(src.split(/[?#]/, 1)[0])
      const filename = resolve(mediaDirectory, pathname.slice(mediaPrefix.length))
      if (!filename.startsWith(mediaDirectory + sep)) return null
      const cached = cache.get(filename)
      if (cached !== undefined) return cached

      const size = probeSize(readFileSync(filename))
      const valid = size && size.wUnits === 'px' && size.hUnits === 'px' && size.width > 0 && size.height > 0
      const result: Dimensions | null = valid ? [Math.round(size.width), Math.round(size.height)] : null
      if (result && size.orientation >= 5) result.reverse()
      cache.set(filename, result)
      return result
    } catch {
      return null
    }
  }

  markdown.renderer.rules.image = (tokens, index, options, env, renderer) => {
    const image = tokens[index]
    if (!image.attrGet('width') && !image.attrGet('height')) {
      const size = dimensions(image.attrGet('src') ?? '')
      if (size) {
        image.attrSet('width', String(size[0]))
        image.attrSet('height', String(size[1]))
      }
    }
    return original(tokens, index, options, env, renderer)
  }
}
