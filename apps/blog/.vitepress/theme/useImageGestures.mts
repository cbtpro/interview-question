import { computed, ref, watch, type Ref } from 'vue'

const MAX_SCALE = 5
const TAP_SLOP = 8
const SWIPE_DISTANCE = 48
const SWIPE_AXIS_RATIO = 1.4

type Point = { x: number; y: number }
type Pose = { scale: number; x: number; y: number }

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max))
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export function useImageGestures(
  stage: Ref<HTMLElement | undefined>,
  image: Ref<HTMLImageElement | undefined>,
  onTap: () => void,
  onSwipe: (delta: number) => void,
) {
  const pose = ref<Pose>({ scale: 1, x: 0, y: 0 })
  const imageStyle = computed(() => ({
    transformOrigin: 'center',
    transform: `translate(${pose.value.x}px, ${pose.value.y}px) scale(${pose.value.scale})`,
  }))

  const pointers = new Map<number, Point>()
  let origin: Point = { x: 0, y: 0 }
  let initialPose = pose.value
  let initialDistance = 0
  let moved = false
  let multiple = false
  let pendingTap = false

  function reset() {
    const target = stage.value
    for (const id of pointers.keys()) {
      if (target?.hasPointerCapture(id)) target.releasePointerCapture(id)
    }
    pointers.clear()
    pendingTap = false
    pose.value = { scale: 1, x: 0, y: 0 }
  }

  watch([stage, image], ([target, picture], _, onCleanup) => {
    reset()
    if (!target || !picture || typeof ResizeObserver === 'undefined') return
    const dimensions = () => [target.clientWidth, target.clientHeight, picture.offsetWidth, picture.offsetHeight]
    let previous = dimensions()
    const observer = new ResizeObserver(() => {
      const current = dimensions()
      if (current.some((value, i) => value !== previous[i])) reset()
      previous = current
    })
    observer.observe(target)
    observer.observe(picture)
    onCleanup(() => observer.disconnect())
  }, { flush: 'post' })

  function place(scale: number, x: number, y: number) {
    const target = stage.value
    const picture = image.value
    if (!target || !picture?.offsetWidth || !picture.offsetHeight) return
    const limitX = Math.max(0, (picture.offsetWidth * scale - target.clientWidth) / 2)
    const limitY = Math.max(0, (picture.offsetHeight * scale - target.clientHeight) / 2)
    pose.value = { scale, x: clamp(x, -limitX, limitX), y: clamp(y, -limitY, limitY) }
  }

  function zoom(initial: Pose, anchor: Point, current: Point, scale: number) {
    const target = stage.value
    if (!target) return
    const bounds = target.getBoundingClientRect()
    const centerX = bounds.left + bounds.width / 2
    const centerY = bounds.top + bounds.height / 2
    const ratio = scale / initial.scale
    // Keep the same image coordinate under the moving midpoint until an edge is reached.
    place(scale,
      current.x - centerX - (anchor.x - centerX - initial.x) * ratio,
      current.y - centerY - (anchor.y - centerY - initial.y) * ratio,
    )
  }

  function rebase() {
    const [a, b] = pointers.values()
    if (!a) return
    origin = b ? midpoint(a, b) : a
    initialDistance = b ? distance(a, b) : 0
    initialPose = pose.value
  }

  function pointerDown(event: PointerEvent) {
    if (event.button !== 0 || pointers.has(event.pointerId)) return
    pendingTap = false
    if (!pointers.size) {
      moved = false
      multiple = false
    } else {
      multiple = true
    }
    stage.value?.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    rebase()
  }

  function pointerMove(event: PointerEvent) {
    if (!pointers.has(event.pointerId)) return
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
    const [a, b] = pointers.values()
    if (b) {
      // Two fingers that began at exactly the same point need a nonzero baseline.
      if (initialDistance < 1) {
        rebase()
        return
      }
      const scale = clamp(initialPose.scale * distance(a, b) / initialDistance, 1, MAX_SCALE)
      zoom(initialPose, origin, midpoint(a, b), scale)
    } else {
      moved ||= distance(a, origin) > TAP_SLOP
      if (initialPose.scale > 1) place(initialPose.scale, initialPose.x + a.x - origin.x, initialPose.y + a.y - origin.y)
    }
  }

  function pointerUp(event: PointerEvent) {
    if (!pointers.has(event.pointerId)) return
    pointerMove(event)
    pointers.delete(event.pointerId)
    if (pointers.size) {
      rebase()
      return
    }
    if (multiple) return
    // Wait for the browser's own click before closing the modal.
    pendingTap = !moved
    const dx = event.clientX - origin.x
    const dy = event.clientY - origin.y
    if (initialPose.scale === 1 && Math.abs(dx) >= SWIPE_DISTANCE && Math.abs(dx) >= Math.abs(dy) * SWIPE_AXIS_RATIO) {
      onSwipe(dx < 0 ? 1 : -1)
    }
  }

  function pointerCancel(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return
    multiple = true
    pendingTap = false
    rebase()
  }

  function pointerClick(event: MouseEvent) {
    // Native button activation from the keyboard or assistive technology has no pointer sequence.
    if (event.detail !== 0 && !pendingTap) return
    pendingTap = false
    onTap()
  }

  function wheel(event: WheelEvent) {
    const target = stage.value
    if (!target || !image.value || pointers.size || !event.deltaY) return
    event.preventDefault()
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? target.clientHeight : 1
    const scale = clamp(pose.value.scale * Math.exp(-event.deltaY * unit / 300), 1, MAX_SCALE)
    const anchor = { x: event.clientX, y: event.clientY }
    zoom(pose.value, anchor, anchor, scale)
  }

  return { imageStyle, reset, pointerDown, pointerMove, pointerUp, pointerCancel, pointerClick, wheel }
}
