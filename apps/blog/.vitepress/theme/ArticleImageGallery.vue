<script setup lang="ts">
import { onContentUpdated } from 'vitepress'
import { useImageGestures } from './useImageGestures.mts'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useId } from 'vue'

type Slide = {
  src: string
  srcset: string
  alt: string
  name: string
  link: string
}

const dialog = ref<HTMLDialogElement>()
const stage = ref<HTMLButtonElement>()
const previewImage = ref<HTMLImageElement>()
const titleId = useId()
const slides = shallowRef<Slide[]>([])
const index = ref(0)
const current = computed(() => slides.value[index.value])
const imageFailed = ref(false)

let article: HTMLElement | null = null
let mounted = false
let returnFocus: HTMLElement | null = null
let unlockScroll: (() => void) | undefined
const { imageStyle, reset, pointerDown, pointerMove, pointerUp, pointerCancel, pointerClick, wheel } =
  useImageGestures(stage, previewImage, () => closeGallery(), changeSlide)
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

const filenamePattern = /\.(?:avif|bmp|gif|ico|jpe?g|png|svg|webp)$/i

function imageName(image: HTMLImageElement, src: string, fallback: string) {
  // Imported Markdown often keeps the original filename in alt and serves a hashed URL.
  const originalName = image.alt.trim()
  if (filenamePattern.test(originalName)) return originalName.split(/[\\/]/).pop() || originalName
  if (!src) return fallback
  try {
    const url = new URL(src, document.baseURI)
    if (url.protocol === 'http:' || url.protocol === 'https:') {
      const filename = url.pathname.split('/').pop()
      if (filename) return decodeURIComponent(filename)
    }
  } catch {
    // Use the description for images without a usable filename.
  }
  return fallback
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

  const name = imageName(image, src, caption || '图片 ' + (position + 1))
  return { src, srcset, alt: caption || name, name, link }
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
  reset()
  returnFocus = focusableTrigger(image)
  unlockScroll = lockPageScroll()
  modal.showModal()
  void nextTick(() => stage.value?.focus({ preventScroll: true }))
  return true
}

function closeGallery(restoreFocus = true) {
  const trigger = returnFocus
  returnFocus = null
  if (dialog.value?.open) dialog.value.close()
  unlockScroll?.()
  unlockScroll = undefined
  reset()
  slides.value = []
  if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true })
}

function changeSlide(delta: number) {
  const total = slides.value.length
  if (total < 2) return
  reset()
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
  >
    <template v-if="current">
      <header class="gallery-header">
        <h2 :id="titleId" :title="current.name">{{ current.name }}</h2>
      </header>

      <div class="gallery-viewport">
        <button
          ref="stage"
          type="button"
          class="gallery-stage"
          :aria-label="'关闭图片预览：' + current.alt"
          @pointerdown="pointerDown"
          @pointermove="pointerMove"
          @pointerup="pointerUp"
          @pointercancel="pointerCancel"
          @lostpointercapture="pointerCancel"
          @click.stop.prevent="pointerClick"
          @wheel="wheel"
        >
          <img
            v-if="!imageFailed"
            :key="index"
            ref="previewImage"
            :src="current.src || undefined"
            :srcset="current.srcset || undefined"
            :sizes="current.srcset ? '100vw' : undefined"
            :alt="current.alt"
            :style="imageStyle"
            draggable="false"
            @error="imageFailed = true"
          >
        </button>
        <div v-if="imageFailed" class="image-error" role="status">
          <p>图片暂时无法显示。</p>
          <a v-if="current.src" :href="current.src" target="_blank" rel="noopener noreferrer">打开原图</a>
        </div>
      </div>

      <footer class="gallery-footer">
        <div v-if="slides.length > 1" class="gallery-arrows">
          <button type="button" class="gallery-prev" aria-label="上一张" title="上一张" @click="changeSlide(-1)" />
          <button type="button" class="gallery-next" aria-label="下一张" title="下一张" @click="changeSlide(1)" />
        </div>
        <a v-if="current.link" :href="current.link" target="_blank" rel="noopener noreferrer">打开图片链接</a>
        <span class="gallery-counter" aria-live="polite" aria-atomic="true">
          <span aria-hidden="true">{{ index + 1 }} / {{ slides.length }}</span>
          <span class="visually-hidden">第 {{ index + 1 }} 张，共 {{ slides.length }} 张</span>
        </span>
      </footer>
    </template>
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
  width: 100%;
  height: 100%;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);
  overflow: hidden;
  overscroll-behavior: contain;
  border: 0;
  background: #141618;
  color: #f3f4f5;
  color-scheme: dark;
}

.article-image-gallery[open] {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
}

.article-image-gallery::backdrop { background: #141618; }

.gallery-header,
.gallery-footer {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 54px;
  padding-inline: clamp(16px, 3vw, 44px);
}

.gallery-header h2 {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: .875rem;
  font-weight: 500;
  color: #d4d7db;
}

.gallery-viewport { position: relative; min-width: 0; min-height: 0; }

.gallery-stage {
  display: grid;
  place-items: center;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  width: 100%;
  height: 100%;
  padding: 0;
  overflow: hidden;
  border: 0;
  background: transparent;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  cursor: zoom-out;
}

.gallery-stage img {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: 100%;
  pointer-events: none;
}

.gallery-arrows { display: flex; gap: 4px; }
.gallery-arrows button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: #d4d7db;
}

.gallery-arrows button::before {
  content: '';
  width: 10px;
  height: 10px;
  border: solid currentColor;
  border-width: 1.5px 1.5px 0 0;
}
.gallery-prev::before { transform: translateX(2px) rotate(-135deg); }
.gallery-next::before { transform: translateX(-2px) rotate(45deg); }
@media (hover: hover) {
  .gallery-arrows button:hover { background: #ffffff16; color: white; }
}

.article-image-gallery :is(button, a):focus-visible { outline: 2px solid #a8e0d8; outline-offset: -3px; }
.gallery-counter {
  margin-inline-start: auto;
  color: #c2c6ca;
  font-size: .8125rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.gallery-footer a, .image-error a { color: #b8e2db; text-decoration: underline; }
.gallery-footer a { font-size: .875rem; }

.image-error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  pointer-events: none;
}
.image-error a { display: inline-block; padding: 8px; pointer-events: auto; }
</style>
