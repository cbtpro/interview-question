// One simultaneous, noiseless testing round. Bottle and mouse indices are zero-based.
export const BOTTLE_COUNT = 1000
const bitCount = Math.ceil(Math.log2(BOTTLE_COUNT))
const binary = { kind: 'binary', mice: bitCount, columns: bitCount, buckets: 1, degree: 0, maxPoisons: 1 }
const individual = { kind: 'individual', mice: BOTTLE_COUNT, columns: 1, buckets: BOTTLE_COUNT, degree: 0, maxPoisons: BOTTLE_COUNT }
const allKnown = { ...individual, kind: 'known', mice: 0, columns: 0, buckets: 0 }

function requireCount(value, min, max, name) {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer between ${min} and ${max}`)
  }
}

// Use the digits of a bottle number in base q as polynomial coefficients over F_q.
// Two distinct degree-r polynomials agree at no more than r evaluation points.
// Across L > d*r columns, every clean bottle has a group containing no poison.
const designs = [binary]
for (const q of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]) {
  let degree = 0
  let codes = q
  while (codes < BOTTLE_COUNT) {
    degree++
    codes *= q
  }
  for (let d = 2; ; d++) {
    const columns = d * degree + 1
    const mice = columns * q
    if (columns > q || mice >= individual.mice) break
    designs.push({ kind: 'polynomial', mice, columns, buckets: q, degree, maxPoisons: d })
  }
}
designs.push(individual)
designs.sort((a, b) => a.mice - b.mice || b.maxPoisons - a.maxPoisons)
designs.forEach(Object.freeze)
Object.freeze(allKnown)

// Smallest cost among the implemented designs, not a global multi-poison optimum.
export function planForPoisons(d, { budgetMode = false } = {}) {
  requireCount(d, 1, BOTTLE_COUNT, 'poison count')
  if (d === BOTTLE_COUNT && !budgetMode) return allKnown
  return designs.find(plan => plan.maxPoisons >= d)
}

export function planForBudget(m) {
  requireCount(m, 0, BOTTLE_COUNT, 'mouse budget')
  let best = null
  for (const plan of designs) {
    if (plan.mice > m) break
    if (!best || plan.maxPoisons > best.maxPoisons) best = plan
  }
  return best
}

export function capacityForMice(m) {
  return planForBudget(m)?.maxPoisons ?? 0
}

// Each q needs at most 37 kB. Compute its table once, on first use.
const fieldTables = new Map()
function bucketsFor(q) {
  if (fieldTables.has(q)) return fieldTables.get(q)
  const table = new Uint8Array(q * BOTTLE_COUNT)
  for (let column = 0; column < q; column++) {
    for (let id = 0; id < BOTTLE_COUNT; id++) {
      let digits = id
      let power = 1
      let value = 0
      while (digits > 0) {
        value += (digits % q) * power
        power = power * column % q
        digits = Math.floor(digits / q)
      }
      table[column * BOTTLE_COUNT + id] = value % q
    }
  }
  fieldTables.set(q, table)
  return table
}

export function groupContains(plan, mouseIndex, id) {
  if (!Number.isInteger(mouseIndex) || mouseIndex < 0 || mouseIndex >= plan.mice ||
      !Number.isInteger(id) || id < 0 || id >= BOTTLE_COUNT) return false
  if (plan.kind === 'binary') return Boolean(id & (1 << (bitCount - 1 - mouseIndex)))
  if (plan.kind === 'individual') return id === mouseIndex
  const column = Math.floor(mouseIndex / plan.buckets)
  return bucketsFor(plan.buckets)[column * BOTTLE_COUNT + id] === mouseIndex % plan.buckets
}

export function simulate(plan, poisonIds) {
  const poisons = new Set(poisonIds)
  requireCount(poisons.size, plan.kind === 'known' ? BOTTLE_COUNT : 1, plan.maxPoisons, 'poison count')
  const outcomes = new Uint8Array(plan.mice)
  for (const id of poisons) {
    requireCount(id, 0, BOTTLE_COUNT - 1, 'bottle id')
    if (plan.kind === 'binary') {
      for (let i = 0; i < plan.mice; i++) outcomes[i] = Number(groupContains(plan, i, id))
    } else if (plan.kind === 'individual') {
      outcomes[id] = 1
    } else if (plan.kind === 'polynomial') {
      const table = bucketsFor(plan.buckets)
      for (let column = 0; column < plan.columns; column++) {
        const bucket = table[column * BOTTLE_COUNT + id]
        outcomes[column * plan.buckets + bucket] = 1
      }
    }
  }
  return outcomes
}

// Inspect a prefix of the already-obtained results, without running another round.
// The binary code uses both values; positive pools alone do not identify a member
// when several bottles can be poisoned. In that case remove members of clean pools.
export function decode(plan, outcomes, observed = plan.mice) {
  requireCount(observed, 0, plan.mice, 'observed results')
  if (outcomes.length < observed) throw new RangeError('Missing observed results')
  const possible = new Set()
  let mask = 0
  let bits = 0
  if (plan.kind === 'binary') {
    for (let index = 0; index < observed; index++) {
      const bit = 1 << (bitCount - 1 - index)
      mask |= bit
      if (outcomes[index]) bits |= bit
    }
  }
  const table = plan.kind === 'polynomial' ? bucketsFor(plan.buckets) : null
  for (let id = 0; id < BOTTLE_COUNT; id++) {
    if (plan.kind === 'binary' && (id & mask) !== bits) continue
    if (plan.kind === 'individual' && id < observed && !outcomes[id]) continue
    let excluded = false
    if (table) {
      for (let column = 0; column < plan.columns; column++) {
        const index = column * plan.buckets + table[column * BOTTLE_COUNT + id]
        if (index >= observed) break
        if (!outcomes[index]) {
          excluded = true
          break
        }
      }
    }
    if (!excluded) possible.add(id)
  }
  return possible
}
