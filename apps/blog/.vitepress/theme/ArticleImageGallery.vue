<script setup lang="ts">
import { onContentUpdated } from 'vitepress'
import { useImageGestures } from './useImageGestures.mts'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, useId, watch } from 'vue'

type Slide = {
  src: string
  srcset: string
  alt: string
  name: string
  link: string
}

const dialog = ref<HTMLDialogElement>()
const stage = ref<HTMLDivElement>()
const closeButton = ref<HTMLButtonElement>()
const firstBuffer = ref<HTMLImageElement>()
const secondBuffer = ref<HTMLImageElement>()
const previewImage = shallowRef<HTMLImageElement>()
const titleId = useId()
const slides = shallowRef<Slide[]>([])
const index = ref(0)
const current = computed(() => slides.value[index.value])
const presented = shallowRef<{ slide: Slide; index: number }>()
const imageFailed = ref(false)
const imageLoading = ref(false)
const visibleSlide = computed(() => imageFailed.value ? current.value : presented.value?.slide ?? current.value)
const visibleIndex = computed(() => imageFailed.value ? index.value : presented.value?.index ?? index.value)
const shareStatus = ref('')
const previewStateKey = 'interviewBlogImagePreview'
const IMAGE_URL_DELAY = 180

let article: HTMLElement | null = null
let articlePath = ''
let mounted = false
let returnFocus: HTMLElement | null = null
let unlockScroll: (() => void) | undefined
let closingFromHistory = false
let imageUrlTimer: number | undefined
const { reset, pointerDown, pointerMove, pointerUp, pointerCancel, pointerClick, wheel } =
  useImageGestures(stage, previewImage, closeGallery, changeSlide)
const triggers = new Map<Element, HTMLImageElement>()
const restoreAttributes: (() => void)[] = []
const bufferedSlides = new WeakMap<HTMLImageElement, Slide>()

watch([current, firstBuffer, secondBuffer], ([slide, first, second], _, onCleanup) => {
  if (!slide || !first || !second) return
  const shown = previewImage.value
  if (shown && bufferedSlides.get(shown) === slide) {
    imageLoading.value = false
    imageFailed.value = false
    presented.value = { slide, index: index.value }
    return
  }

  const buffer = shown === first ? second : first
  if (bufferedSlides.get(buffer) !== slide) {
    buffer.alt = slide.alt
    if (slide.srcset) {
      buffer.sizes = '100vw'
      buffer.srcset = slide.srcset
    } else {
      buffer.removeAttribute('srcset')
      buffer.removeAttribute('sizes')
    }
    if (slide.src) buffer.src = slide.src
    else buffer.removeAttribute('src')
    bufferedSlides.set(buffer, slide)
  }

  let stale = false
  const loadingTimer = window.setTimeout(() => { if (!stale) imageLoading.value = true }, 160)
  onCleanup(() => {
    stale = true
    window.clearTimeout(loadingTimer)
  })
  function finish(available: boolean) {
    window.clearTimeout(loadingTimer)
    if (stale || current.value !== slide || !dialog.value?.open) return
    imageLoading.value = false
    imageFailed.value = !available
    if (!available) return
    reset()
    buffer.style.removeProperty('transform')
    previewImage.value = buffer
    presented.value = { slide, index: index.value }
  }
  // Keep the previous frame visible until the incoming image is ready to paint.
  void buffer.decode().then(() => finish(true), () => finish(buffer.complete && buffer.naturalWidth > 0))
}, { flush: 'post' })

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

function fitViewport() {
  const modal = dialog.value
  const viewport = window.visualViewport
  if (!modal?.open || !viewport) return
  Object.assign(modal.style, {
    width: viewport.width + 'px',
    height: viewport.height + 'px',
    left: viewport.offsetLeft + 'px',
    top: viewport.offsetTop + 'px',
  })
}

function showImage(images: HTMLImageElement[], position: number) {
  const modal = dialog.value
  if (!modal || modal.open) return

  slides.value = images.map(toSlide)
  index.value = position
  imageFailed.value = false
  shareStatus.value = ''
  reset()
  returnFocus = focusableTrigger(images[position])
  unlockScroll = lockPageScroll()
  modal.showModal()
  fitViewport()
  void nextTick(() => { if (modal.open) closeButton.value?.focus({ preventScroll: true }) })
}

function hideGallery(restoreFocus = true) {
  cancelImageUrl()
  const trigger = returnFocus
  returnFocus = null
  if (dialog.value?.open) dialog.value.close()
  unlockScroll?.()
  unlockScroll = undefined
  reset()
  previewImage.value = undefined
  presented.value = undefined
  imageLoading.value = false
  slides.value = []
  if (restoreFocus && trigger?.isConnected) trigger.focus({ preventScroll: true })
}

function writeImageUrl(position: number | null, push = false) {
  const url = new URL(window.location.href)
  if (position === null) url.searchParams.delete('image')
  else url.searchParams.set('image', String(position + 1))
  if (url.href === window.location.href) return

  const state = { ...window.history.state, scrollPosition: window.scrollY }
  if (push) {
    window.history.replaceState(state, '')
    window.history.pushState({ ...state, [previewStateKey]: true }, '', url)
  } else {
    if (position === null) delete state[previewStateKey]
    window.history.replaceState(state, '', url)
  }
}

function cancelImageUrl() {
  if (imageUrlTimer !== undefined) window.clearTimeout(imageUrlTimer)
  imageUrlTimer = undefined
}

function flushImageUrl() {
  if (imageUrlTimer === undefined) return
  cancelImageUrl()
  if (dialog.value?.open && articlePath === window.location.pathname) writeImageUrl(index.value)
}

function syncFromUrl() {
  cancelImageUrl()
  closingFromHistory = false
  if (window.location.pathname !== articlePath) {
    if (slides.value.length) hideGallery(false)
    return
  }
  const value = new URLSearchParams(window.location.search).get('image') ?? ''
  const position = /^[1-9]\d*$/.test(value) ? Number(value) - 1 : -1
  const images = articleImages()
  if (!images[position]) {
    if (slides.value.length) hideGallery()
    return
  }
  if (dialog.value?.open) {
    if (position !== index.value) selectSlide(position)
  } else {
    showImage(images, position)
  }
}

function closeGallery() {
  if (!slides.value.length) return
  const ownsPreview = window.history.state?.[previewStateKey] && new URLSearchParams(window.location.search).has('image')
  if (ownsPreview) flushImageUrl()
  hideGallery()
  if (ownsPreview) {
    closingFromHistory = true
    window.history.back()
  } else {
    writeImageUrl(null)
  }
}

function selectSlide(position: number) {
  imageLoading.value = false
  shareStatus.value = ''
  index.value = position
}

function changeSlide(delta: number) {
  const total = slides.value.length
  if (total < 2) return
  const position = (index.value + delta + total) % total
  selectSlide(position)
  cancelImageUrl()
  imageUrlTimer = window.setTimeout(flushImageUrl, IMAGE_URL_DELAY)
}

async function copyPreviewLink() {
  flushImageUrl()
  try {
    await navigator.clipboard.writeText(window.location.href)
    shareStatus.value = '链接已复制'
  } catch {
    shareStatus.value = '请从地址栏复制图片链接'
  }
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
  if (!image || closingFromHistory || dialog.value?.open) return
  const images = articleImages()
  const position = images.indexOf(image)
  if (position < 0) return
  event.preventDefault()
  event.stopPropagation()
  writeImageUrl(position, true)
  showImage(images, position)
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
  if (article !== next || articlePath !== window.location.pathname) hideGallery(false)
  articlePath = window.location.pathname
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
    if (trigger instanceof HTMLAnchorElement && !trigger.classList.contains('vp-raw')) {
      // Image-only links open the dialog before VitePress can route their clicks.
      trigger.classList.add('vp-raw')
      restoreAttributes.push(() => { trigger.classList.remove('vp-raw') })
    }
    markAttribute(image, 'data-article-image-zoom', '')
    markAttribute(trigger, 'data-article-image-zoom', '')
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
  if (imageUrlTimer === undefined) syncFromUrl()
}

onMounted(() => {
  mounted = true
  window.addEventListener('popstate', syncFromUrl)
  window.visualViewport?.addEventListener('resize', fitViewport)
  window.visualViewport?.addEventListener('scroll', fitViewport)
  void nextTick(bindArticle)
})

onContentUpdated(() => { void nextTick(bindArticle) })

onBeforeUnmount(() => {
  mounted = false
  window.removeEventListener('popstate', syncFromUrl)
  window.visualViewport?.removeEventListener('resize', fitViewport)
  window.visualViewport?.removeEventListener('scroll', fitViewport)
  hideGallery(false)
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
    <template v-if="visibleSlide">
      <header class="gallery-header">
        <h2 :id="titleId" :title="visibleSlide.name">{{ visibleSlide.name }}</h2>
        <button type="button" class="gallery-header-action" @click="copyPreviewLink">{{ shareStatus === '链接已复制' ? '已复制' : '复制链接' }}</button>
        <button ref="closeButton" type="button" class="gallery-header-action" autofocus @click="closeGallery">关闭</button>
        <span class="visually-hidden" role="status">{{ shareStatus }}</span>
      </header>

      <div class="gallery-viewport">
        <div
          ref="stage"
          class="gallery-stage"
          @pointerdown="pointerDown"
          @pointermove="pointerMove"
          @pointerup="pointerUp"
          @pointercancel="pointerCancel"
          @lostpointercapture="pointerCancel"
          @click.stop.prevent="pointerClick"
          @wheel="wheel"
        >
          <img ref="firstBuffer" class="gallery-image" :class="{ 'gallery-image--active': !imageFailed && previewImage && previewImage === firstBuffer }"
            :aria-hidden="!previewImage || previewImage !== firstBuffer || imageFailed" alt="" decoding="async" fetchpriority="high" draggable="false">
          <img ref="secondBuffer" class="gallery-image" :class="{ 'gallery-image--active': !imageFailed && previewImage && previewImage === secondBuffer }"
            :aria-hidden="!previewImage || previewImage !== secondBuffer || imageFailed" alt="" decoding="async" fetchpriority="high" draggable="false">
        </div>
        <p v-if="imageLoading" class="gallery-loading" role="status">正在加载图片…</p>
        <div v-if="imageFailed" class="image-error" role="status">
          <p>图片暂时无法显示。</p>
          <a v-if="visibleSlide.src" :href="visibleSlide.src" target="_blank" rel="noopener noreferrer">打开原图</a>
        </div>
      </div>

      <footer class="gallery-footer">
        <div v-if="slides.length > 1" class="gallery-arrows">
          <button type="button" class="gallery-prev" aria-label="上一张" title="上一张" @click="changeSlide(-1)" />
          <button type="button" class="gallery-next" aria-label="下一张" title="下一张" @click="changeSlide(1)" />
        </div>
        <a v-if="visibleSlide.link" :href="visibleSlide.link" target="_blank" rel="noopener noreferrer">打开图片链接</a>
        <span class="gallery-counter" aria-live="polite" aria-atomic="true">
          <span aria-hidden="true">{{ visibleIndex + 1 }} / {{ slides.length }}</span>
          <span class="visually-hidden">第 {{ visibleIndex + 1 }} 张，共 {{ slides.length }} 张</span>
        </span>
      </footer>
    </template>
  </dialog>
</template>

<style scoped>
:global(.vp-doc [data-article-image-zoom]) { cursor: zoom-in; -webkit-tap-highlight-color: transparent; }

:global(.vp-doc [data-article-image-zoom]:focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.article-image-gallery {
  position: fixed;
  inset: 0 auto auto 0;
  width: 100%;
  width: 100dvw;
  height: 100%;
  height: 100dvh;
  box-sizing: border-box;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
  overflow: hidden;
  overscroll-behavior: contain;
  border: 0;
  background: #141618;
  color: #f3f4f5;
  color-scheme: dark;
  -webkit-tap-highlight-color: transparent;
}

.article-image-gallery[open] {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto minmax(0, 1fr) auto;
}

.article-image-gallery::backdrop { background: #141618; }

.gallery-header,
.gallery-footer {
  align-items: center;
  gap: clamp(6px, 2vw, 12px);
  min-width: 0;
  min-height: 54px;
  padding-inline: clamp(12px, 3vw, 44px);
}

.gallery-header { display: flex; }
.gallery-header h2 {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: .875rem;
  font-weight: 500;
  color: #d4d7db;
}

.gallery-header-action {
  flex: none;
  min-height: 44px;
  padding-inline: 7px;
  border-radius: 6px;
  white-space: nowrap;
  font-size: .8125rem;
}

.gallery-footer { display: grid; grid-template-columns: auto minmax(0, 1fr) max-content; }
.gallery-viewport { position: relative; min-width: 0; min-height: 0; }

.gallery-stage {
  position: relative;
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

.gallery-image {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: scale-down;
  visibility: hidden;
  pointer-events: none;
}

.gallery-image--active { visibility: visible; }

.gallery-loading {
  position: absolute;
  inset: auto 16px 12px;
  text-align: center;
  pointer-events: none;
}

.gallery-arrows { display: flex; grid-column: 1; gap: 4px; }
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
  grid-column: 3;
  position: relative;
  justify-self: end;
  color: #c2c6ca;
  font-size: .8125rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.visually-hidden {
  position: absolute;
  inset-inline-start: 0;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.gallery-footer a, .image-error a { color: #b8e2db; text-decoration: underline; }
.gallery-footer a {
  grid-column: 2;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: .875rem;
}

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
