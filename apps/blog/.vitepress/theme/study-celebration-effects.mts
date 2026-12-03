// Three visual modes adapted from https://github.com/cbtpro/congrats.
import airplaneUrl from './assets/celebration-airplane.svg?url'

const effects = ['confetti', 'airdrop', 'balloons'] as const
export type Effect = typeof effects[number]

const colors = ['#ff5c70', '#ffc247', '#4ecb9a', '#5595ff', '#b376ed']
const emoji = ['🎉', '✨', '🎊', '🌸', '🎈', '🌟']
const random = (min: number, max: number) => min + Math.random() * (max - min)
const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]

export function chooseEffect(previous?: Effect) {
  return pick(effects.filter(effect => effect !== previous))
}

// Positions and velocities are fractions of the viewport so a burst follows a resize.
type Paper = {
  birth: number; x: number; y: number; vx: number; vy: number
  size: number; spin: number; phase: number; color: string; symbol: string
}

export function playEffect(canvas: HTMLCanvasElement, effect: Effect, duration: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const seconds = duration / 1000
  const paper: Paper[] = []
  const direction = Math.random() < .5 ? 1 : -1
  const flightHeight = random(.21, .34)
  const arc = random(-.09, .09)
  const flightTime = seconds * .76

  function flight(t: number) {
    return {
      x: direction === 1 ? -.08 + 1.16 * t : 1.08 - 1.16 * t,
      y: flightHeight + 4 * arc * t * (1 - t),
    }
  }

  function addPaper(birth: number, x: number, y: number, vx: number, vy: number) {
    paper.push({ birth, x, y, vx, vy, size: random(5, 10), spin: random(-7, 7),
      phase: random(0, Math.PI * 2), color: pick(colors), symbol: Math.random() < .06 ? pick(emoji) : '' })
  }

  let plane: HTMLImageElement | undefined
  if (effect === 'confetti') {
    for (let i = 0; i < 135; i++) {
      const side = i % 2 === 0 ? 1 : -1
      const inset = random(0, .06)
      addPaper((i % 3) * .12, side === 1 ? inset : 1 - inset, random(.78, .96),
        side * random(.29, .65), random(-1.35, -.78))
    }
  } else if (effect === 'airdrop') {
    plane = new Image()
    plane.src = airplaneUrl
    for (let i = 0; i < 84; i++) {
      const t = random(.06, .94)
      const { x, y } = flight(t)
      addPaper(t * flightTime, x - direction * .016, y + .01,
        direction * random(.025, .11), random(.02, .16))
    }
  }
  const balloons = Array.from({ length: effect === 'balloons' ? 18 : 0 }, () => ({
    x: random(.04, .96), y: random(1, 1.22), rise: random(.42, .69),
    size: random(12, 23), phase: random(0, Math.PI * 2), color: pick(colors),
  }))

  const start = performance.now()
  let frame = 0
  let width = 1
  let height = 1

  function resize() {
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx!.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0)
  }

  function draw(context: CanvasRenderingContext2D, elapsed: number) {
    context.clearRect(0, 0, width, height)
    context.globalAlpha = Math.min(1, Math.max(0, (seconds - elapsed) / .3))
    for (const p of paper) {
      const age = elapsed - p.birth
      if (age < 0) continue
      const x = (p.x + p.vx * (1 - Math.exp(-age)) + .009 * Math.sin(p.phase + age * 4) * age) * width
      const y = (p.y + p.vy * age + .5 * age * age) * height
      if (y > height + 16) continue
      context.save()
      context.translate(x, y)
      context.rotate(p.phase + p.spin * age)
      if (p.symbol) {
        context.font = '16px "Apple Color Emoji", "Segoe UI Emoji", sans-serif'
        context.fillText(p.symbol, -8, 6)
      } else {
        context.scale(Math.max(.18, Math.abs(Math.cos(age * 4 + p.phase))), 1)
        context.fillStyle = p.color
        context.fillRect(-p.size / 2, -p.size * .8, p.size, p.size * 1.6)
      }
      context.restore()
    }
    if (plane && elapsed < flightTime) {
      const t = elapsed / flightTime
      const { x, y } = flight(t)
      const size = Math.max(36, Math.min(56, width * .065))
      context.save()
      context.translate(x * width, y * height)
      context.rotate(Math.atan2(4 * arc * (1 - 2 * t) * height, direction * 1.16 * width) + Math.PI / 4)
      if (plane.naturalWidth) context.drawImage(plane, -size / 2, -size / 2, size, size)
      else {
        context.font = size + 'px sans-serif'
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        context.fillText('✈️', 0, 0)
      }
      context.restore()
    }
    for (const b of balloons) {
      const sway = Math.sin(b.phase + elapsed * 2)
      const x = b.x * width + sway * 11
      const y = (b.y - b.rise * elapsed) * height
      const r = b.size
      context.save()
      context.translate(x, y)
      context.beginPath()
      context.moveTo(0, r)
      context.bezierCurveTo(8, 2 * r, -8, 2.6 * r, sway * 7, 3.4 * r)
      context.strokeStyle = b.color
      context.stroke()
      const fill = context.createRadialGradient(-r * .35, -r * .5, 0, 0, 0, r)
      fill.addColorStop(0, '#fff')
      fill.addColorStop(.5, b.color)
      context.fillStyle = fill
      context.beginPath()
      context.ellipse(0, 0, r * .8, r, sway * .08, 0, Math.PI * 2)
      context.fill()
      context.beginPath()
      context.moveTo(0, r * .88)
      context.lineTo(-3, r + 4)
      context.lineTo(3, r + 4)
      context.fill()
      context.restore()
    }
  }

  const render = (now: number) => {
    const elapsed = (now - start) / 1000
    draw(ctx, elapsed)
    if (elapsed < seconds) frame = window.requestAnimationFrame(render)
  }
  resize()
  window.addEventListener('resize', resize)
  frame = window.requestAnimationFrame(render)
  return () => {
    window.cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    ctx.clearRect(0, 0, width, height)
  }
}
