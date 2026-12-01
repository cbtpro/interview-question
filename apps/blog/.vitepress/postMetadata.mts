import type { ContentData } from 'vitepress'

export function normalizePostTags(value: unknown): string[] {
  const raw: unknown[] = Array.isArray(value) ? value : [value]
  return [...new Set(raw.flatMap((tag) => typeof tag === 'string' && tag.trim() ? [tag.trim()] : []))]
}

export function postMetadata({ url, frontmatter }: ContentData) {
  const tags = normalizePostTags(frontmatter.tags)
  return {
    url,
    tags: tags.length ? tags : ['未分类'],
    title: String(frontmatter.title ?? url),
    date: String(frontmatter.date ?? ''),
    description: String(frontmatter.description ?? ''),
  }
}
