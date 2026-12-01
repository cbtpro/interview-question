import { createContentLoader } from 'vitepress'
import { postMetadata } from './postMetadata.mts'

export default createContentLoader('posts/**/*.md', {
  transform(raw) {
    return raw
      .filter(({ url }) => url !== '/posts/')
      .map(postMetadata)
      .sort((a, b) => b.date.localeCompare(a.date) || a.url.localeCompare(b.url))
  },
})
