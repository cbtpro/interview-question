import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const worldHeight = 100
const curveSegments = 12
const palettes = {
  light: {
    root: 0x655181, topic: 0x466c96, article: 0x367963,
    branch: 0x8795a5, branchActive: 0x566c83,
    reference: 0x8065a0, referenceActive: 0x634487, board: 0xf8f8fa,
  },
  dark: {
    root: 0xb7a0ce, topic: 0x87a8d3, article: 0x78bda8,
    branch: 0x72859c, branchActive: 0xa0b6cc,
    reference: 0xa28dbd, referenceActive: 0xc5adde, board: 0x202631,
  },
}

function connectLines(material, dashed = false) {
  const mesh = new THREE.LineSegments(new THREE.BufferGeometry(), material)
  mesh.frustumCulled = false
  mesh.visible = false
  return { mesh, dashed, capacity: 0, vertices: 0 }
}

function reserveLines(batch, size) {
  if (size <= batch.capacity) return

  batch.capacity = Math.max(size, 32, batch.capacity * 2)
  batch.mesh.geometry.dispose()
  batch.mesh.geometry = new THREE.BufferGeometry()
  const attributes = batch.dashed ? { position: 3, color: 3, lineDistance: 1 } : { position: 3, color: 3 }
  for (const [name, width] of Object.entries(attributes)) {
    batch.mesh.geometry.setAttribute(name, new THREE.BufferAttribute(
      new Float32Array(batch.capacity * 2 * width),
      width,
    ).setUsage(THREE.DynamicDrawUsage))
  }
}

function writeSegment(batch, from, to, tint) {
  const { position, color } = batch.mesh.geometry.attributes
  const vertex = batch.vertices
  position.setXYZ(vertex, from.x, from.y, from.z)
  position.setXYZ(vertex + 1, to.x, to.y, to.z)
  color.setXYZ(vertex, tint.r, tint.g, tint.b)
  color.setXYZ(vertex + 1, tint.r, tint.g, tint.b)
  batch.vertices += 2
}

export function createKnowledgeScene(canvas, { onProject, onActivate, onHover, onUnavailable }) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) throw new Error('WebGL 2 is unavailable')

  const view = canvas.ownerDocument.defaultView
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.setClearColor(0x000000, 0)

  const world = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-50, 50, 50, -50, .1, 500)
  camera.position.set(0, 0, 160)
  const originalTouchAction = canvas.style.touchAction
  const controls = new OrbitControls(camera, canvas)
  canvas.style.touchAction = 'pan-y'
  controls.enablePan = false
  controls.minZoom = .55
  controls.maxZoom = 3.5
  controls.update()

  const keyLight = new THREE.DirectionalLight(0xfff8ef, 1.4)
  keyLight.position.set(-55, 75, 100)
  world.add(new THREE.AmbientLight(0xecf1ff, .95), keyLight)

  const nodeGeometry = {
    root: new THREE.DodecahedronGeometry(1, 0),
    topic: new THREE.SphereGeometry(1, 20, 14),
    article: new THREE.IcosahedronGeometry(1, 0),
  }
  const pickGeometry = new THREE.SphereGeometry(1, 12, 8)
  const haloGeometry = new THREE.RingGeometry(.91, 1, 36)
  const pickMaterial = new THREE.MeshBasicMaterial({ visible: false })
  const branches = connectLines(new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: .82,
    depthWrite: false,
  }))
  const references = connectLines(new THREE.LineDashedMaterial({
    vertexColors: true,
    transparent: true,
    opacity: .9,
    depthWrite: false,
    dashSize: 6,
    gapSize: 4,
  }), true)
  references.mesh.renderOrder = 1
  world.add(branches.mesh, references.mesh)

  const entries = new Map()
  const pointer = new THREE.Vector2()
  const projected = new THREE.Vector3()
  const raycaster = new THREE.Raycaster()
  const edgeColor = new THREE.Color()
  const surfaceColor = new THREE.Color()
  const previousPoint = new THREE.Vector3()
  const nextPoint = new THREE.Vector3()
  const curve = new THREE.QuadraticBezierCurve3()
  const referenceEnds = []
  let edges = []
  let palette = palettes.light
  let width = 0
  let height = 0
  let pixelRatio = 0
  let frame
  let hovered = null
  let pointed = null
  let press
  let disposed = false
  let contextLost = false

  function addNode(node) {
    const color = palette[node.kind]
    const marker = new THREE.Mesh(
      nodeGeometry[node.kind],
      new THREE.MeshPhongMaterial({
        color,
        emissive: color,
        shininess: 35,
        flatShading: node.kind !== 'topic',
        transparent: true,
      }),
    )
    const halo = new THREE.Mesh(
      haloGeometry,
      new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false }),
    )
    const hit = new THREE.Mesh(pickGeometry, pickMaterial)
    hit.userData.key = node.key
    const group = new THREE.Group()
    group.add(marker, halo, hit)
    world.add(group)

    const entry = { node, group, marker, halo, hit, radius: 1 }
    entries.set(node.key, entry)
    return entry
  }

  function removeNode(entry) {
    world.remove(entry.group)
    entry.marker.material.dispose()
    entry.halo.material.dispose()
  }

  function styleNode(entry) {
    const { node, marker, halo, radius } = entry
    const active = hovered === node.key
    const muted = node.muted && !active
    const color = palette[node.kind]

    marker.scale.setScalar(radius * (active ? 1.14 : 1))
    marker.material.color.setHex(color)
    marker.material.emissive.setHex(color)
    marker.material.opacity = muted ? .23 : .99
    marker.material.depthWrite = !muted
    marker.material.emissiveIntensity = active ? .19 : node.center ? .1 : .045
    halo.visible = !muted
    halo.material.color.setHex(color)
    halo.material.opacity = active ? .6 : node.center ? .43 : .19
    halo.scale.setScalar(radius * (active ? 1.58 : 1.37))
  }

  function positionOnBoard(point, result) {
    const worldWidth = worldHeight * width / height
    return result.set(
      (point.x / 100 - .5) * worldWidth,
      (.5 - point.y / 100) * worldHeight,
      point.z ?? 0,
    )
  }

  function layoutNode(entry) {
    const { node, group } = entry
    entry.radius = node.size / 2 * worldHeight / height
    positionOnBoard(node, group.position)
    styleNode(entry)
  }

  function layoutEdges() {
    if (!height) return
    branches.vertices = 0
    references.vertices = 0
    referenceEnds.length = 0
    const routes = []
    let branchSegments = 0
    let referenceSegments = 0
    for (const edge of edges) {
      const from = entries.get(edge.from)
      const to = entries.get(edge.to)
      if (from?.node.muted || to?.node.muted) continue
      const path = edge.path?.length >= 2 ? edge.path : null
      if (!path && (!from || !to)) continue

      const batch = edge.kind === 'reference' ? references : branches
      const count = path ? path.length - 1 : batch.dashed ? curveSegments : 1
      if (batch.dashed) referenceSegments += count
      else branchSegments += count
      routes.push({ from, to, batch, path, edge })
    }

    reserveLines(branches, branchSegments)
    reserveLines(references, referenceSegments)
    surfaceColor.setHex(palette.board)
    for (const { from, to, batch, path, edge } of routes) {
      const color = batch.dashed
        ? edge.highlighted ? palette.referenceActive : palette.reference
        : edge.highlighted ? palette.branchActive : palette.branch
      edgeColor.setHex(color)
      if (!edge.highlighted) {
        const fade = Math.max(.04, .19 - .025 * Math.log2((edge.count ?? 1) + 1))
        edgeColor.lerp(surfaceColor, fade)
      }

      if (path) {
        positionOnBoard(path[0], previousPoint)
        for (let index = 1; index < path.length; index++) {
          positionOnBoard(path[index], nextPoint)
          writeSegment(batch, previousPoint, nextPoint, edgeColor)
          previousPoint.copy(nextPoint)
        }
      } else if (batch.dashed) {
        const start = from.group.position
        const end = to.group.position
        const x = end.x - start.x
        const y = end.y - start.y
        const span = Math.hypot(x, y)
        const bend = span ? Math.min(10, span * .15) / span : 0
        curve.v0.copy(start)
        curve.v1.copy(start).lerp(end, .5).addScaledVector(nextPoint.set(-y, x, 0), bend)
        curve.v2.copy(end)
        previousPoint.copy(start)
        for (let index = 1; index <= curveSegments; index++) {
          curve.getPoint(index / curveSegments, nextPoint)
          writeSegment(batch, previousPoint, nextPoint, edgeColor)
          previousPoint.copy(nextPoint)
        }
      } else {
        writeSegment(batch, from.group.position, to.group.position, edgeColor)
      }
      if (batch.dashed) referenceEnds.push(batch.vertices)
    }

    for (const batch of [branches, references]) {
      const { mesh, vertices } = batch
      mesh.geometry.setDrawRange(0, vertices)
      mesh.visible = vertices > 0
      if (mesh.visible) {
        mesh.geometry.attributes.position.needsUpdate = true
        mesh.geometry.attributes.color.needsUpdate = true
      }
    }
  }

  function projectDashes() {
    if (!references.mesh.visible) return

    const { position, lineDistance } = references.mesh.geometry.attributes
    let vertex = 0
    // Each citation starts a fresh dash pattern, measured in CSS pixels of the current view.
    for (const end of referenceEnds) {
      let distance = 0
      previousPoint.fromBufferAttribute(position, vertex).project(camera)
      while (vertex < end) {
        nextPoint.fromBufferAttribute(position, vertex + 1).project(camera)
        lineDistance.setX(vertex, distance)
        distance += Math.hypot(
          (nextPoint.x - previousPoint.x) * width / 2,
          (nextPoint.y - previousPoint.y) * height / 2,
        )
        lineDistance.setX(vertex + 1, distance)
        previousPoint.copy(nextPoint)
        vertex += 2
      }
    }
    lineDistance.needsUpdate = true
  }

  function render() {
    frame = undefined
    if (disposed || contextLost || !width || !height) return

    camera.updateMatrixWorld()
    projectDashes()
    const positions = {}
    for (const [key, entry] of entries) {
      entry.halo.quaternion.copy(camera.quaternion)
      const minimumRadius = 13 * worldHeight / (height * camera.zoom)
      entry.hit.scale.setScalar(Math.max(entry.radius, minimumRadius))

      projected.copy(entry.group.position).project(camera)
      const x = (projected.x + 1) * 50
      const y = (1 - projected.y) * 50
      positions[key] = {
        x: THREE.MathUtils.clamp(x, 0, 100),
        y: THREE.MathUtils.clamp(y, 0, 100),
        visible: x >= 0 && x <= 100 && y >= 0 && y <= 100 && Math.abs(projected.z) <= 1,
        size: entry.node.size * camera.zoom,
      }
    }
    renderer.render(world, camera)
    onProject(positions)
  }

  function requestRender() {
    if (frame === undefined && !disposed && !contextLost) {
      frame = view.requestAnimationFrame(render)
    }
  }

  function measure() {
    const { width: nextWidth, height: nextHeight } = canvas.getBoundingClientRect()
    const nextRatio = Math.min(view.devicePixelRatio || 1, 2)
    if (!nextWidth || !nextHeight || (nextWidth === width && nextHeight === height && nextRatio === pixelRatio)) return

    width = nextWidth
    height = nextHeight
    pixelRatio = nextRatio
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(width, height, false)
    const halfWidth = worldHeight / 2 * width / height
    camera.left = -halfWidth
    camera.right = halfWidth
    camera.updateProjectionMatrix()
    for (const entry of entries.values()) layoutNode(entry)
    layoutEdges()
    requestRender()
  }

  function update(scene) {
    if (disposed || contextLost) return

    palette = scene.dark ? palettes.dark : palettes.light
    const keys = new Set(scene.nodes.map(({ key }) => key))
    for (const [key, entry] of entries) {
      if (keys.has(key)) continue
      removeNode(entry)
      entries.delete(key)
    }
    for (const node of scene.nodes) {
      let entry = entries.get(node.key)
      if (entry && entry.node.kind !== node.kind) {
        removeNode(entry)
        entry = null
      }
      entry ??= addNode(node)
      entry.node = node
      if (height) layoutNode(entry)
    }
    edges = scene.edges
    layoutEdges()
    requestRender()
  }

  function setHovered(key) {
    if (hovered === key || disposed) return
    const previous = entries.get(hovered)
    hovered = key
    if (previous) styleNode(previous)
    const current = entries.get(key)
    if (current) styleNode(current)
    requestRender()
  }

  function setPointed(key) {
    if (pointed === key) return
    pointed = key
    canvas.style.cursor = key === null ? '' : 'pointer'
    onHover(key)
  }

  function pick(event) {
    const bounds = canvas.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width
    const y = (event.clientY - bounds.top) / bounds.height
    if (!(x >= 0 && x <= 1 && y >= 0 && y <= 1)) return null

    pointer.set(2 * x - 1, 1 - 2 * y)
    camera.updateMatrixWorld()
    world.updateMatrixWorld()
    raycaster.setFromCamera(pointer, camera)
    const targets = [...entries.values()]
      .filter(({ node }) => !node.center)
      .map(({ hit }) => hit)
    const intersections = raycaster.intersectObjects(targets, false)

    let best = null
    let distance = Infinity
    // Adjacent nodes can share a hit area. Prefer the one closer to the pointer.
    for (const { object } of intersections) {
      const key = object.userData.key
      projected.copy(entries.get(key).group.position).project(camera)
      const dx = (projected.x - pointer.x) * bounds.width
      const dy = (projected.y - pointer.y) * bounds.height
      const score = dx * dx + dy * dy
      if (score >= distance) continue
      best = key
      distance = score
    }
    return best
  }

  function onPointerDown(event) {
    press = event.isPrimary && event.button === 0
      ? { id: event.pointerId, x: event.clientX, y: event.clientY, dragged: false }
      : undefined
  }

  function onPointerMove(event) {
    if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 5) {
      press.dragged = true
    }
    if (press?.dragged || event.pointerType === 'touch') return
    setPointed(pick(event))
  }

  function onPointerUp(event) {
    const activation = press?.id === event.pointerId && !press.dragged
      && Math.hypot(event.clientX - press.x, event.clientY - press.y) <= 5
    press = undefined
    if (!activation) return
    const key = pick(event)
    if (key !== null) onActivate(key, event)
  }

  function onPointerLeave() {
    setPointed(null)
  }

  function onPointerCancel() {
    press = undefined
    setPointed(null)
  }

  function onContextLost(event) {
    event.preventDefault()
    contextLost = true
    onUnavailable()
  }

  function onWheel(event) {
    // OrbitControls listens to unmodified wheel events. Keep their native page scrolling.
    event.stopImmediatePropagation()
    if (!event.ctrlKey && !event.metaKey) return
    event.preventDefault()

    const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1)
    zoom(THREE.MathUtils.clamp(-pixels / 120, -2, 2))
  }

  function zoom(direction) {
    camera.zoom = THREE.MathUtils.clamp(
      camera.zoom * (1.24 ** direction),
      controls.minZoom,
      controls.maxZoom,
    )
    camera.updateProjectionMatrix()
    controls.update()
    requestRender()
  }

  function reset() {
    controls.reset()
    requestRender()
  }

  controls.saveState()
  controls.addEventListener('change', requestRender)
  const resizeObserver = new view.ResizeObserver(measure)
  resizeObserver.observe(canvas)
  view.addEventListener('resize', measure)
  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointerleave', onPointerLeave)
  canvas.addEventListener('pointercancel', onPointerCancel)
  canvas.addEventListener('wheel', onWheel, { capture: true, passive: false })
  canvas.addEventListener('webglcontextlost', onContextLost)
  measure()

  function dispose() {
    if (disposed) return
    disposed = true
    if (frame !== undefined) view.cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    view.removeEventListener('resize', measure)
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerup', onPointerUp)
    canvas.removeEventListener('pointerleave', onPointerLeave)
    canvas.removeEventListener('pointercancel', onPointerCancel)
    canvas.removeEventListener('wheel', onWheel, true)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    controls.removeEventListener('change', requestRender)
    controls.dispose()
    canvas.style.touchAction = originalTouchAction
    canvas.style.cursor = ''
    for (const entry of entries.values()) removeNode(entry)
    entries.clear()
    for (const geometry of [...Object.values(nodeGeometry), pickGeometry, haloGeometry]) {
      geometry.dispose()
    }
    pickMaterial.dispose()
    for (const { mesh } of [branches, references]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    renderer.dispose()
  }

  return { update, setHovered, zoom, reset, dispose }
}
