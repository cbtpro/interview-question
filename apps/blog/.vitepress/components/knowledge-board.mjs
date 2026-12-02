export function boardColumns(width) {
  if (width < 420) return 3
  if (width < 660) return 4
  return width < 900 ? 5 : 6
}

export function layoutKnowledgeBoard(root, items, maxColumns, kind = 'branch', legendHeight = 34) {
  const columns = Math.min(maxColumns, Math.max(2, items.length))
  const rows = Math.ceil(items.length / columns)
  // The camera tools and legend float inside the same viewport as the nodes.
  const firstRow = 137
  const rowSpacing = 40
  // Allow for the bottom inset, the node radius and a gap above the overlay.
  const legendSpace = Math.max(34, legendHeight) + 34
  const height = Math.max(436, firstRow + Math.max(0, rows - 1) * rowSpacing + legendSpace)
  const cell = 92 / columns
  const y = (px) => px * 100 / height
  const center = { ...root, x: 50, y: y(69), center: true }
  const bus = y(106)
  const rails = new Map()
  const branches = []
  const nodes = items.map((item, index) => {
    const rail = 4 + (index % columns) * cell
    const node = { ...item, x: rail + cell * .16, y: y(firstRow + Math.floor(index / columns) * rowSpacing) }
    rails.set(rail, node.y)
    branches.push({ from: center.key, to: node.key, kind, path: [{ x: rail, y: node.y }, node] })
    return node
  })
  const xs = [...rails.keys()]
  const trunk = xs.length ? [
    { kind, path: [center, { x: center.x, y: bus }] },
    { kind, path: [{ x: Math.min(center.x, ...xs), y: bus }, { x: Math.max(center.x, ...xs), y: bus }] },
    ...xs.map((x) => ({ kind, path: [{ x, y: bus }, { x, y: rails.get(x) }] })),
  ] : []
  return { nodes: [center, ...nodes], edges: [...trunk, ...branches], height, labelWidth: cell * .76 }
}
