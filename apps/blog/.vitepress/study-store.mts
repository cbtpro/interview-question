import { onMounted, readonly, ref, shallowRef } from 'vue'
import legacyPostSlugs from './legacy-post-slugs.json'
import { studyPaths } from './study-paths.mts'

type StudyCelebration = { kind: 'article' | 'path'; id: string; title: string }
const celebrations = shallowRef<StudyCelebration[]>([])

export type Reading = {
  url: string
  title: string
  heading: string
  offset: number
  scrollY: number
  progress: number
  updatedAt: number
  completed: boolean
}

export type StudyPace = 'daily' | 'intensive' | 'alternate'

export type StudyPlan = {
  id: string
  pathId: string
  title: string
  startDate: string
  createdAt: number
  pace?: StudyPace
}

export type StudyTask = {
  id: string
  day: string
  title: string
  url?: string
  planId?: string
  done: boolean
}

export type StudyState = {
  readings: Record<string, Reading>
  recent: string
  plans: StudyPlan[]
  tasks: StudyTask[]
}

type TaskInput = { day: string; title: string; url?: string }
type PlanInput = {
  pathId: string
  title: string
  startDate: string
  pace?: StudyPace
  tasks: (Omit<TaskInput, 'day'> & { day: string | number })[]
}

const redirectedSlugs = new Map(Object.entries(legacyPostSlugs))
const version = 1
const storageKey = 'interview-blog:study:v' + version
const emptyState = (): StudyState => ({ readings: {}, recent: '', plans: [], tasks: [] })
const state = shallowRef<StudyState>(emptyState())
const ready = ref(false)
let persistedText: string | null = null
let hasLocalChanges = false

const text = (value: unknown): string => typeof value === 'string' ? value.trim() : ''
const number = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback

function object(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : null
}

export function studyUrl(value: unknown): string {
  const path = text(value).split(/[?#]/, 1)[0]
  if (!path.startsWith('/posts/') || path.endsWith('/') || path.includes('\\') || path.includes('//')) return ''
  let decoded = path
  try {
    decoded = decodeURI(path)
  } catch {
    // Keep literal percent characters in valid article filenames.
  }
  if (decoded.split('/').some(segment => segment === '..' || segment === '.')) return ''
  const slug = decoded.slice('/posts/'.length).replace(/\.html$/, '')
  const target = redirectedSlugs.get(slug)
  return target ? '/posts/' + target + '.html' : decoded
}

export function localStudyDay(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return String(date.getFullYear()).padStart(4, '0') + '-' + month + '-' + day
}

function dayAsDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(0)
  date.setFullYear(year, month - 1, day)
  date.setHours(12, 0, 0, 0)
  return localStudyDay(date) === value ? date : null
}

function normalizeReading(value: unknown, key: string): Reading | null {
  const item = object(value)
  const url = studyUrl(item?.url ?? key)
  if (!item || !url) return null
  return {
    url,
    title: text(item.title) || url,
    heading: text(item.heading),
    offset: number(item.offset),
    scrollY: Math.max(0, number(item.scrollY)),
    progress: Math.max(0, Math.min(100, Math.round(number(item.progress)))),
    updatedAt: Math.max(0, number(item.updatedAt)),
    completed: item.completed === true,
  }
}

function normalizePace(value: unknown): StudyPace | undefined {
  return value === 'daily' || value === 'intensive' || value === 'alternate' ? value : undefined
}

function normalizePlan(value: unknown): StudyPlan | null {
  const item = object(value)
  if (!item) return null
  const { id, pathId, title, startDate } = item
  if (!text(id) || !text(pathId) || !text(title) || !dayAsDate(startDate)) return null
  return {
    id: text(id),
    pathId: text(pathId),
    title: text(title),
    startDate: text(startDate),
    createdAt: Math.max(0, number(item.createdAt)),
    pace: normalizePace(item.pace),
  }
}

function normalizeTask(value: unknown): StudyTask | null {
  const item = object(value)
  if (!item) return null
  if (!text(item.id) || !dayAsDate(item.day) || !text(item.title)) return null
  const url = studyUrl(item.url)
  const planId = text(item.planId)
  return {
    id: text(item.id),
    day: text(item.day),
    title: text(item.title),
    ...(url ? { url } : {}),
    ...(planId ? { planId } : {}),
    done: item.done === true,
  }
}

function parseState(raw: string | null): StudyState {
  if (!raw) return emptyState()

  try {
    const snapshot = object(JSON.parse(raw))
    const input = object(snapshot?.state)
    if (snapshot?.version !== version || !input) return emptyState()

    const result = emptyState()
    for (const [key, value] of Object.entries(object(input.readings) ?? {})) {
      const item = normalizeReading(value, key)
      if (item && (!result.readings[item.url] || item.updatedAt >= result.readings[item.url].updatedAt)) {
        result.readings[item.url] = item
      }
    }
    if (Array.isArray(input.plans)) {
      const plans = input.plans.map(normalizePlan).filter((plan): plan is StudyPlan => plan !== null)
      result.plans = [...new Map(plans.map(plan => [plan.id, plan])).values()]
    }
    if (Array.isArray(input.tasks)) {
      const planIds = new Set(result.plans.map(plan => plan.id))
      const tasks = input.tasks.map(normalizeTask)
        .filter((task): task is StudyTask => task !== null && (!task.planId || planIds.has(task.planId)))
      result.tasks = [...new Map(tasks.map(task => [task.id, task])).values()]
    }

    const recent = studyUrl(input.recent)
    result.recent = result.readings[recent] ? recent : Object.values(result.readings).reduce(
      (latest, entry) => entry.updatedAt >= (result.readings[latest]?.updatedAt ?? 0) ? entry.url : latest,
      '',
    )
    return result
  } catch {
    return emptyState()
  }
}

function readStorage() {
  if (hasLocalChanges) return
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (raw !== persistedText) {
      state.value = parseState(raw)
      persistedText = raw
    }
  } catch {
    // Browsers may deny storage or make it unavailable in an embedded context.
  }
}

function onStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) readStorage()
}

function initialize() {
  if (ready.value || typeof window === 'undefined') return
  readStorage()
  window.addEventListener('storage', onStorage)
  ready.value = true
}

function currentState(): StudyState | null {
  if (typeof window === 'undefined') return null
  initialize()
  readStorage()
  return state.value
}

function save(next: StudyState) {
  state.value = next
  try {
    const serialized = JSON.stringify({ version, state: next })
    window.localStorage.setItem(storageKey, serialized)
    persistedText = serialized
    hasLocalChanges = false
  } catch {
    // Continue providing in-memory state for this tab if persistence fails.
    hasLocalChanges = true
  }
}

function id() {
  return window.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2)
}

function updateReading(input: Pick<Reading, 'url'> & Partial<Reading>, completed?: boolean) {
  const current = currentState()
  const url = studyUrl(input.url)
  if (!current || !url) return

  const previous = current.readings[url]
  const reading = normalizeReading({
    ...previous,
    ...input,
    url,
    title: text(input.title) || previous?.title || url,
    updatedAt: Date.now(),
    completed: completed ?? previous?.completed ?? false,
  }, url)
  if (!reading) return
  save({ ...current, recent: url, readings: { ...current.readings, [url]: reading } })
  if (reading.completed !== (previous?.completed ?? false)) return reading
}

function recordReading(entry: Pick<Reading, 'url'> & Partial<Reading>) {
  updateReading(entry)
}

function markComplete(url: string, completed: boolean, title?: string) {
  const changed = updateReading({ url, title }, completed)
  if (!changed) return

  const paths = studyPaths.filter(path => path.steps.some(step => step.url === changed.url))
  if (!paths.length) return
  if (!completed) {
    celebrations.value = celebrations.value.filter(item => item.kind === 'article'
      ? item.id !== changed.url
      : !paths.some(path => path.id === item.id))
    return
  }

  const finishedPaths = paths.filter(path => path.steps.every(step => state.value.readings[step.url]?.completed))
  celebrations.value = [
    ...celebrations.value,
    { kind: 'article', id: changed.url, title: changed.title },
    ...finishedPaths.map(path => ({ kind: 'path' as const, id: path.id, title: path.title })),
  ]
}

function createPlan({ pathId, title, startDate, tasks, pace }: PlanInput) {
  const current = currentState()
  const start = dayAsDate(startDate)
  pathId = text(pathId)
  title = text(title)
  if (!current || !start || !pathId || !title || !Array.isArray(tasks)) return ''

  const existing = current.plans.find(plan => plan.pathId === pathId && plan.startDate === startDate)
  if (existing && (!tasks.length || current.tasks.some(task => task.planId === existing.id))) return existing.id

  const plan: StudyPlan = existing ?? { id: id(), pathId, title, startDate, createdAt: Date.now(), pace: normalizePace(pace) }
  const entries: StudyTask[] = []
  for (const task of tasks) {
    let day = task.day
    if (typeof day === 'number' && Number.isSafeInteger(day) && day > 0) {
      const date = new Date(start)
      date.setDate(start.getDate() + day - 1)
      day = localStudyDay(date)
    }
    const entry = normalizeTask({ ...task, id: id(), day, planId: plan.id })
    if (entry) entries.push(entry)
  }
  if (!existing || entries.length) {
    save({ ...current, plans: existing ? current.plans : [...current.plans, plan], tasks: [...current.tasks, ...entries] })
  }
  return plan.id
}

function addTask(input: TaskInput) {
  const current = currentState()
  if (!current) return ''
  const entry = normalizeTask({ ...input, id: id() })
  if (!entry) return ''
  save({ ...current, tasks: [...current.tasks, entry] })
  return entry.id
}

function toggleTask(taskId: string) {
  const current = currentState()
  if (!current || !current.tasks.some(task => task.id === taskId)) return
  save({ ...current, tasks: current.tasks.map(task => task.id === taskId ? { ...task, done: !task.done } : task) })
}

function removeTask(taskId: string) {
  const current = currentState()
  if (!current || !current.tasks.some(task => task.id === taskId)) return
  save({ ...current, tasks: current.tasks.filter(task => task.id !== taskId) })
}

function removePlan(planId: string) {
  const current = currentState()
  if (!current || !current.plans.some(plan => plan.id === planId)) return
  save({
    ...current,
    plans: current.plans.filter(plan => plan.id !== planId),
    tasks: current.tasks.filter(task => task.planId !== planId),
  })
}

const store = {
  state: readonly(state),
  ready: readonly(ready),
  celebrations: readonly(celebrations),
  dismissCelebration() { celebrations.value = celebrations.value.slice(1) },
  recordReading,
  markComplete,
  createPlan,
  addTask,
  toggleTask,
  removeTask,
  removePlan,
}

export function useStudyStore() {
  onMounted(initialize)
  return store
}
