<script setup lang="ts">
import { onContentUpdated } from 'vitepress'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useId } from 'vue'

type Slide = {
  src: string
  srcset: string
  alt: string
  caption: string
  link: string
}

const dialog = ref<HTMLDialogElement>()
const closeButton = ref<HTMLButtonElement>()
const titleId = useId()
const slides = shallowRef<Slide[]>([])
const index = ref(0)
const current = computed(() => slides.value[index.value])
const imageFailed = ref(false)

let article: HTMLElement | null = null
let mounted = false
let returnFocus: HTMLElement | null = null
let unlockScroll: (() => void) | undefined
let backdropPress = false
const triggers = new Map<Element, HTMLImageElement>()
const restoreAttributes: (() => void)[] = []

function markAttribute(element: Element, name: string, value: string) {
  const previous = element.getAttribute(name)
  if (previous === value) return
  element.setAttribute(name, value)
  restoreAttributes.push(() => {
    if (element.getAttribute(name) !== value) return
    if (previous === null) element.removeAttribute(name)
    else element.setAttribute(name, previous)
  })
}

function articleImages() {
  return Array.from(article?.querySelectorAll<HTMLImageElement>('img[src], img[srcset]') ?? [])
    .filter(image => image.currentSrc || image.getAttribute('src') || image.getAttribute('srcset'))
}

function imageCaption(image: HTMLImageElement) {
  const candidates = [
    image.closest('figure')?.querySelector('figcaption')?.textContent,
    image.getAttribute('title'),
    image.getAttribute('alt'),
  ]
  for (const candidate of candidates) {
    const text = candidate?.trim()
    if (text && !/^(?:image[-_ .]?)?[\da-f][\da-f._-]*\.(?:png|jpe?g|gif|webp|svg|bmp|avif)$/i.test(text)) return text
  }
  return ''
}

function imageAnchor(image: HTMLImageElement) {
  return image.closest<HTMLAnchorElement>('a[href]')
}

function focusableTrigger(image: HTMLImageElement) {
  const link = imageAnchor(image)
  return link && !link.textContent?.trim() && link.querySelectorAll('img').length === 1 ? link : image
}

function toSlide(image: HTMLImageElement, position: number): Slide {
  const caption = imageCaption(image)
  const original = image.currentSrc || image.src
  const href = imageAnchor(image)?.href
  let src = original
  let srcset = image.srcset
  let link = ''

  if (href) {
    try {
      const url = new URL(href, document.baseURI)
      if (url.protocol === 'https:' || url.protocol === 'http:') {
        if (/\.(?:png|jpe?g|gif|webp|svg|bmp|avif|ico)$/i.test(url.pathname)) {
          src = url.href
          srcset = ''
        } else if (url.href !== original) {
          link = url.href
        }
      }
    } catch {
      // A malformed link destination can still wrap a valid article image.
    }
  }

  return { src, srcset, alt: caption || '第 ' + (position + 1) + ' 张文章图片', caption, link }
}

function lockPageScroll() {
  const style = document.documentElement.style
  const overflow = style.getPropertyValue('overflow')
  const overflowPriority = style.getPropertyPriority('overflow')
  const gutter = style.getPropertyValue('scrollbar-gutter')
  const gutterPriority = style.getPropertyPriority('scrollbar-gutter')

  if (window.innerWidth > document.documentElement.clientWidth) {
    style.setProperty('scrollbar-gutter', 'stable')
  }
  style.setProperty('overflow', 'hidden')

  return () => {
    style.setProperty('overflow', overflow, overflowPriority)
    style.setProperty('scrollbar-gutter', gutter, gutterPriority)
  }
}

function openImage(image: HTMLImageElement) {
  const modal = dialog.value
  if (!modal || modal.open) return false

  const images = articleImages()
  const position = images.indexOf(image)
  if (position < 0) return false

  slides.value = images.map(toSlide)
  index.value = position
  imageFailed.value = false
  backdropPress = false
  returnFocus = focusableTrigger(image)
  unlockScroll = lockPageScroll()
  modal.showModal()
  closeButton.value?.focus({ preventScroll: true })
  return true
}

function closeGallery(restoreFocus = true) {
  const trigger = returnFocus
  returnFocus = null
  if (dialog.value?.open) dialog.value.close()
  unlockScroll?.()
  unlockScroll = undefined
  slides.value = []
  if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true })
}

function changeSlide(delta: number) {
  const total = slides.value.length
  if (total < 2) return
  imageFailed.value = false
  index.value = (index.value + delta + total) % total
}

function findTrigger(target: EventTarget | null) {
  if (!(target instanceof Element)) return
  return triggers.get(target) ?? triggers.get(target.closest('[data-article-image-zoom]') ?? target)
}

function hasModifier(event: MouseEvent | KeyboardEvent) {
  return event.ctrlKey || event.metaKey || event.shiftKey || event.altKey
}

function openFromEvent(event: MouseEvent | KeyboardEvent) {
  if (event.defaultPrevented || hasModifier(event)) return
  if (event instanceof MouseEvent && event.button !== 0) return
  if (event instanceof KeyboardEvent && event.key !== 'Enter' && event.key !== ' ') return

  const image = findTrigger(event.target)
  if (!image || !openImage(image)) return
  event.preventDefault()
  event.stopPropagation()
}

function onGalleryKey(event: KeyboardEvent) {
  if (hasModifier(event) || slides.value.length < 2) return
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  changeSlide(event.key === 'ArrowRight' ? 1 : -1)
}

function clearTriggers() {
  for (const restore of restoreAttributes.splice(0)) restore()
  triggers.clear()
}

function bindArticle() {
  if (!mounted || typeof dialog.value?.showModal !== 'function') return

  const next = dialog.value.closest('.VPDoc')?.querySelector<HTMLElement>('.vp-doc') ?? null
  closeGallery(false)
  clearTriggers()
  if (article !== next) {
    article?.removeEventListener('click', openFromEvent)
    article?.removeEventListener('keydown', openFromEvent)
    article = next
    article?.addEventListener('click', openFromEvent)
    article?.addEventListener('keydown', openFromEvent)
  }

  articleImages().forEach((image, position) => {
    const trigger = focusableTrigger(image)
    triggers.set(image, image)
    triggers.set(trigger, image)
    markAttribute(image, 'data-article-image-zoom', '')
    markAttribute(trigger, 'aria-haspopup', 'dialog')
    if (trigger === image) {
      if (!image.hasAttribute('tabindex')) markAttribute(image, 'tabindex', '0')
      if (!image.hasAttribute('role')) markAttribute(image, 'role', 'button')
    }
    if (!trigger.hasAttribute('aria-label')) {
      const caption = imageCaption(image)
      markAttribute(trigger, 'aria-label', caption ? '查看大图：' + caption : '查看第 ' + (position + 1) + ' 张图片')
    }
  })
}

onMounted(() => {
  mounted = true
  void nextTick(bindArticle)
})

onContentUpdated(() => { void nextTick(bindArticle) })

onBeforeUnmount(() => {
  mounted = false
  closeGallery(false)
  clearTriggers()
  article?.removeEventListener('click', openFromEvent)
  article?.removeEventListener('keydown', openFromEvent)
})
</script>

<template>
  <dialog
    ref="dialog"
    class="article-image-gallery"
    :aria-labelledby="titleId"
    @cancel.prevent="closeGallery()"
    @close="!dialog?.open && closeGallery()"
    @keydown="onGalleryKey"
    @pointerdown="backdropPress = $event.target === dialog"
    @click.self="backdropPress && closeGallery()"
  >
    <header class="gallery-header">
      <h2 :id="titleId">图片查看器</h2>
      <span v-if="current" class="gallery-counter" aria-live="polite">第 {{ index + 1 }} 张 / 共 {{ slides.length }} 张</span>
      <button ref="closeButton" type="button" class="gallery-button" autofocus @click="closeGallery()">关闭</button>
    </header>
    <div v-if="current" class="gallery-stage">
      <img
        v-if="!imageFailed"
        :key="index"
        :src="current.src || undefined"
        :srcset="current.srcset || undefined"
        :sizes="current.srcset ? '100vw' : undefined"
        :alt="current.alt"
        draggable="false"
        @error="imageFailed = true"
      >
      <div v-else class="image-error" role="status">
        <p>图片暂时无法显示。</p>
        <a v-if="current.src" :href="current.src" target="_blank" rel="noopener noreferrer">打开原图</a>
      </div>
    </div>
    <footer v-if="current" class="gallery-footer">
      <button v-if="slides.length > 1" type="button" class="gallery-button" @click="changeSlide(-1)">上一张</button>
      <div class="gallery-caption">
        <p v-if="current.caption">{{ current.caption }}</p>
        <a v-if="current.link" :href="current.link" target="_blank" rel="noopener noreferrer">打开图片链接</a>
      </div>
      <button v-if="slides.length > 1" type="button" class="gallery-button" @click="changeSlide(1)">下一张</button>
    </footer>
  </dialog>
</template>

<style scoped>
:global(.vp-doc img[data-article-image-zoom]) { cursor: zoom-in; }

:global(.vp-doc img[data-article-image-zoom]:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.article-image-gallery {
  position: fixed;
  inset: 0;
  width: min(1160px, calc(100vw - 36px));
  max-width: none;
  max-height: calc(100dvh - 36px);
  margin: auto;
  padding: 0;
  overflow: auto;
  overscroll-behavior: contain;
  border: 1px solid #7384a84a;
  border-radius: 16px;
  background: #101827;
  color: #f1f5ff;
  box-shadow: 0 24px 80px #0008;
}

.article-image-gallery::backdrop { background: #080d19d9; }

.gallery-header,
.gallery-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 52px;
  padding: 8px 16px;
}

.gallery-header { border-bottom: 1px solid #c1d0ee29; }
.gallery-footer { border-top: 1px solid #c1d0ee29; }

.gallery-header h2 { font-size: 1rem; font-weight: 680; }
.gallery-counter { color: #c7d4eb; font-size: .84rem; }

.gallery-stage {
  display: grid;
  place-items: center;
  min-height: 88px;
  padding: 12px;
  background: #080f1b;
}

.gallery-stage img {
  display: block;
  max-width: 100%;
  max-height: max(70px, calc(100dvh - 190px));
  object-fit: contain;
  user-select: none;
}

.gallery-button {
  flex: 0 0 auto;
  min-height: 36px;
  padding: 4px 11px;
  border: 1px solid #c1d0ee47;
  border-radius: 7px;
  background: #ffffff0b;
  color: #f1f5ff;
  font-size: .87rem;
  font-weight: 620;
}

.gallery-button:hover { background: #ffffff24; }
.gallery-button:focus-visible,
.gallery-caption a:focus-visible,
.image-error a:focus-visible {
  outline: 2px solid #85e2d1;
  outline-offset: 2px;
}

.gallery-caption {
  flex: 1;
  min-width: 0;
  max-height: 3.25em;
  overflow: auto;
  overflow-wrap: anywhere;
  color: #d0dcf1;
  font-size: .86rem;
  line-height: 1.5;
  text-align: center;
}

.gallery-caption a,
.image-error a { color: #a2e8dd; text-decoration: underline; }

.image-error { padding: 28px 0; color: #d0dcf1; text-align: center; }

@media (max-width: 560px) {
  .article-image-gallery { width: calc(100vw - 16px); max-height: calc(100dvh - 16px); border-radius: 10px; }
  .gallery-header, .gallery-footer { padding-inline: 9px; gap: 7px; }
  .gallery-stage { padding: 5px; }
  .gallery-button { padding-inline: 7px; }
  .gallery-counter { font-size: .75rem; }
}
</style>
