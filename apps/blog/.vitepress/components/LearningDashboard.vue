<script setup lang="ts">
import { useRouter, withBase } from 'vitepress'
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { studyPaths, type StudyPath } from '../study-paths.mts'
import { localStudyDay, studyUrl, useStudyStore, type Reading, type StudyPace, type StudyTask } from '../study-store.mts'

const { state, ready, createPlan, addTask, toggleTask, removeTask } = useStudyStore()
const router = useRouter()
const recent = computed(() => state.value.readings[state.value.recent])

function getReading(url: string): Reading | undefined {
  return state.value.readings[studyUrl(url)]
}

function articleHref(url: string, resume = false) {
  return withBase(studyUrl(url)) + (resume ? '?resume=1' : '')
}

const paths = computed(() => {
  const latestPlans = new Map(state.value.plans.map(plan => [plan.pathId, plan]))
  return studyPaths.map(path => {
    const readings = path.steps.map(step => getReading(step.url))
    const done = readings.filter(reading => reading?.completed).length
    return { ...path, done, started: readings.some(Boolean), plan: latestPlans.get(path.id) }
  })
})

const dialog = ref<HTMLDialogElement>()
const pendingPath = ref<StudyPath>()
const savePlan = ref(false)
const addToCalendar = ref(false)
const planDate = ref('')
const planError = ref('')
const rhythms: Record<StudyPace, { label: string; perDay: number; every: number }> = {
  daily: { label: '每天 1 篇', perDay: 1, every: 1 },
  intensive: { label: '每天 2 篇', perDay: 2, every: 1 },
  alternate: { label: '隔天 1 篇', perDay: 1, every: 2 },
}
const pace = ref<StudyPace>('daily')
const planSteps = computed(() => {
  const steps = pendingPath.value?.steps ?? []
  const unfinished = steps.filter(step => !getReading(step.url)?.completed)
  return unfinished.length ? unfinished : steps
})
const existingPlan = computed(() => state.value.plans.find(plan =>
  plan.pathId === pendingPath.value?.id && plan.startDate === planDate.value,
))
const existingPlanHasTasks = computed(() => Boolean(existingPlan.value && state.value.tasks.some(
  task => task.planId === existingPlan.value?.id,
)))

watch(existingPlan, plan => {
  if (plan?.pace) pace.value = plan.pace
})
watch([savePlan, existingPlanHasTasks], ([enabled, alreadyScheduled]) => {
  if (!enabled || alreadyScheduled) addToCalendar.value = false
})

async function openPlan(path: StudyPath) {
  if (dialog.value?.open) return
  const existing = paths.value.find(item => item.id === path.id)?.plan
  pendingPath.value = path
  savePlan.value = false
  addToCalendar.value = false
  planDate.value = existing?.startDate ?? localStudyDay()
  pace.value = existing?.pace ?? 'daily'
  planError.value = ''
  await nextTick()
  dialog.value?.showModal()
}

function resetClosedPlan() {
  if (!dialog.value?.open) pendingPath.value = undefined
}

function startLearning() {
  const path = pendingPath.value
  const first = planSteps.value[0]
  if (!path || !first) return
  if (savePlan.value) {
    const rhythm = rhythms[pace.value]
    const tasks = addToCalendar.value && !existingPlanHasTasks.value ? planSteps.value.map((step, index) => ({
      day: Math.floor(index / rhythm.perDay) * rhythm.every + 1,
      title: step.title,
      url: step.url,
    })) : []
    if (!createPlan({ pathId: path.id, title: path.title, startDate: planDate.value, pace: pace.value, tasks })) {
      planError.value = '无法创建计划，请确认开始日期。'
      return
    }
  }
  const saved = getReading(first.url)
  dialog.value?.close()
  void router.go(articleHref(first.url, Boolean(saved && !saved.completed)))
}

const today = ref('')
const selectedDay = ref('')
const taskTitle = ref('')
const monthGrid = ref<HTMLElement>()
const weekdays = [
  ['一', '星期一'], ['二', '星期二'], ['三', '星期三'], ['四', '星期四'],
  ['五', '星期五'], ['六', '星期六'], ['日', '星期日'],
]
const dateFormatter = new Intl.DateTimeFormat('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })

onMounted(() => {
  today.value = localStudyDay()
  selectedDay.value = today.value
})

function parseDay(day: string) {
  const [year, month, date] = day.split('-').map(Number)
  const result = new Date(0)
  result.setFullYear(year, month - 1, date)
  result.setHours(12, 0, 0, 0)
  return result
}

const monthTitle = computed(() => {
  if (!selectedDay.value) return ''
  const date = parseDay(selectedDay.value)
  return date.getFullYear() + ' 年 ' + (date.getMonth() + 1) + ' 月'
})
const selectedTitle = computed(() => selectedDay.value ? dateFormatter.format(parseDay(selectedDay.value)) : '')
const tasksByDay = computed(() => {
  const days = new Map<string, StudyTask[]>()
  for (const task of state.value.tasks) {
    const items = days.get(task.day)
    if (items) items.push(task)
    else days.set(task.day, [task])
  }
  return days
})
const selectedTasks = computed(() => tasksByDay.value.get(selectedDay.value) ?? [])
const completedTasks = computed(() => selectedTasks.value.filter(task => task.done).length)

type CalendarCell = {
  day: string
  date: number
  taskCount: number
  completedCount: number
  status?: 'pending' | 'in-progress' | 'completed'
}

const days = computed(() => {
  if (!selectedDay.value) return []
  const first = parseDay(selectedDay.value)
  first.setDate(1)
  const padding = (first.getDay() + 6) % 7
  const last = new Date(first)
  last.setMonth(first.getMonth() + 1, 0)

  const cells: (CalendarCell | null)[] = Array.from({ length: padding }, () => null)
  for (let date = 1; date <= last.getDate(); date++) {
    const current = new Date(first)
    current.setDate(date)
    const day = localStudyDay(current)
    const tasks = tasksByDay.value.get(day) ?? []
    const taskCount = tasks.length
    const completedCount = tasks.filter(task => task.done).length
    const status = !taskCount ? undefined
      : completedCount === taskCount ? 'completed'
      : completedCount ? 'in-progress' : 'pending'
    cells.push({ day, date, taskCount, completedCount, status })
  }
  while (cells.length % 7) cells.push(null)
  return cells
})

function changeMonth(amount: number) {
  const date = parseDay(selectedDay.value)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + amount + 1, 0)
  date.setDate(Math.min(day, date.getDate()))
  selectedDay.value = localStudyDay(date)
}

function showToday() {
  today.value = localStudyDay()
  selectedDay.value = today.value
}

function onCalendarKey(event: KeyboardEvent) {
  const date = parseDay(selectedDay.value)
  const weekday = (date.getDay() + 6) % 7
  const offsets: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
    Home: -weekday,
    End: 6 - weekday,
  }
  if (event.key === 'PageUp' || event.key === 'PageDown') {
    changeMonth((event.key === 'PageUp' ? -1 : 1) * (event.shiftKey ? 12 : 1))
  } else if (event.key in offsets) {
    date.setDate(date.getDate() + offsets[event.key])
    selectedDay.value = localStudyDay(date)
  } else {
    return
  }
  event.preventDefault()
  void nextTick(() => monthGrid.value?.querySelector<HTMLButtonElement>(
    '[data-study-day="' + selectedDay.value + '"]',
  )?.focus())
}

function addManualTask() {
  if (addTask({ day: selectedDay.value, title: taskTitle.value.trim() })) taskTitle.value = ''
}
</script>

<template>
  <div class="learning-dashboard">
    <section id="study-paths" aria-labelledby="study-paths-title">
      <header class="study-section-header">
        <h2 id="study-paths-title">学习路线</h2>
        <a class="study-text-link" href="#study-calendar">查看学习日历</a>
      </header>

      <div v-if="recent" class="study-recent">
        <div class="study-recent-content">
          <p class="study-caption">最近阅读 · {{ recent.progress }}%{{ recent.completed ? ' · 已读完' : '' }}</p>
          <p class="study-recent-title">{{ recent.title }}</p>
          <p v-if="recent.heading" class="study-caption">{{ recent.heading }}</p>
        </div>
        <a class="study-action" :href="articleHref(recent.url, true)">继续阅读</a>
      </div>

      <div class="study-path-grid">
        <article
          v-for="path in paths"
          :key="path.id"
          :aria-labelledby="'study-path-title-' + path.id"
          class="study-card"
        >
          <div class="study-card-summary">
            <h3 :id="'study-path-title-' + path.id">{{ path.title }}</h3>
            <p>{{ path.description }}</p>
          </div>
          <div class="study-progress">
            <progress :value="path.done" :max="path.steps.length" :aria-label="path.title + '完成进度'" />
            <span>{{ path.done }} / {{ path.steps.length }} 篇</span>
          </div>
          <p v-if="path.plan" class="study-caption">
            已建计划 · <time :datetime="path.plan.startDate">{{ path.plan.startDate }}</time> 开始
            <template v-if="path.plan.pace"> · {{ rhythms[path.plan.pace].label }}</template>
          </p>
          <details class="study-steps">
            <summary>查看路线</summary>
            <ol>
              <li v-for="step in path.steps" :key="step.url">
                <a :href="articleHref(step.url)">{{ step.title }}</a>
                <span v-if="getReading(step.url)?.completed" class="study-caption">已读完</span>
              </li>
            </ol>
          </details>
          <button class="study-action" type="button" :disabled="!ready" @click="openPlan(path)">
            {{ path.done === path.steps.length ? '复习路线' : path.started ? '继续学习' : '开始学习' }}
          </button>
        </article>
      </div>
    </section>

    <section id="study-calendar" class="study-calendar" aria-labelledby="study-calendar-title">
      <header class="study-section-header">
        <h2 id="study-calendar-title">学习日历</h2>
      </header>
      <div v-if="selectedDay" class="study-calendar-grid">
        <div class="study-card">
          <div class="study-month-header">
            <h3 aria-live="polite">{{ monthTitle }}</h3>
            <div class="study-month-buttons">
              <button class="study-secondary" type="button" @click="changeMonth(-1)">上月</button>
              <button class="study-secondary" type="button" @click="showToday">今天</button>
              <button class="study-secondary" type="button" @click="changeMonth(1)">下月</button>
            </div>
          </div>
          <div ref="monthGrid" class="study-month" role="group" :aria-label="monthTitle + '日期'">
            <abbr
              v-for="[short, long] in weekdays"
              :key="long"
              class="study-weekday"
              :title="long"
            >{{ short }}</abbr>
            <template v-for="(cell, index) in days" :key="cell?.day || 'empty-' + index">
              <span v-if="!cell" aria-hidden="true" />
              <button
                v-else
                type="button"
                class="study-day"
                :data-study-day="cell.day"
                :data-task-state="cell.status"
                :aria-label="dateFormatter.format(parseDay(cell.day)) + (cell.taskCount ? `，${cell.taskCount} 项任务，已完成 ${cell.completedCount} 项` : '')"
                :aria-pressed="cell.day === selectedDay"
                :aria-current="cell.day === today ? 'date' : undefined"
                :tabindex="cell.day === selectedDay ? 0 : -1"
                @click="selectedDay = cell.day"
                @keydown="onCalendarKey"
              >
                {{ cell.date }}
                <span v-if="cell.status" class="study-day-marker" aria-hidden="true" />
              </button>
            </template>
          </div>
        </div>

        <div class="study-card study-tasks">
          <div class="study-task-header">
            <h3><time :datetime="selectedDay">{{ selectedTitle }}</time></h3>
            <span
              v-if="selectedTasks.length"
              class="study-caption"
              :class="{ 'study-task-count-done': completedTasks === selectedTasks.length }"
              aria-live="polite"
            >
              已完成 {{ completedTasks }} / {{ selectedTasks.length }}
            </span>
          </div>
          <ul v-if="selectedTasks.length" class="study-task-list">
            <li v-for="task in selectedTasks" :key="task.id" :class="{ 'study-task-done': task.done }">
              <input
                type="checkbox"
                :checked="task.done"
                :aria-label="(task.done ? '取消完成' : '完成') + ' ' + task.title"
                @change="toggleTask(task.id)"
              >
              <a v-if="task.url" :href="articleHref(task.url)">{{ task.title }}</a>
              <span v-else>{{ task.title }}</span>
              <button
                class="study-remove"
                type="button"
                :aria-label="'删除 ' + task.title"
                @click="removeTask(task.id)"
              >删除</button>
            </li>
          </ul>
          <p v-else class="study-caption">当天暂无学习任务。</p>
          <form class="study-task-form" @submit.prevent="addManualTask">
            <label for="study-task-title">新增待办</label>
            <div>
              <input
                id="study-task-title"
                v-model="taskTitle"
                type="text"
                required
                maxlength="120"
                placeholder="例如：复习线程池"
              >
              <button class="study-action" type="submit" :disabled="!taskTitle.trim()">添加</button>
            </div>
          </form>
        </div>
      </div>
    </section>

    <dialog
      ref="dialog"
      class="study-dialog"
      aria-labelledby="study-dialog-title"
      @close="resetClosedPlan"
    >
      <form v-if="pendingPath" @submit.prevent="startLearning">
        <h2 id="study-dialog-title">{{ pendingPath.title }}</h2>
        <p class="study-caption">接下来阅读《{{ planSteps[0]?.title }}》</p>
        <label class="study-opt-in">
          <input v-model="savePlan" type="checkbox" autofocus>
          创建学习计划
        </label>
        <template v-if="savePlan">
          <div class="study-plan-fields">
            <label>
              开始日期
              <input v-model="planDate" type="date" required>
            </label>
            <label>
              学习节奏
              <select v-model="pace" :disabled="Boolean(existingPlan?.pace)">
                <option v-for="(rhythm, value) in rhythms" :key="value" :value="value">{{ rhythm.label }}</option>
              </select>
            </label>
          </div>
          <label v-if="!existingPlanHasTasks" class="study-opt-in">
            <input v-model="addToCalendar" type="checkbox">
            将学习任务加入日历
          </label>
          <p v-if="existingPlanHasTasks" class="study-caption">这一天已有该路线的日历任务。</p>
          <p v-else-if="addToCalendar" class="study-caption">{{ planSteps.length }} 篇文章将按顺序加入日历。</p>
          <p v-else-if="existingPlan" class="study-caption">这一天已有该路线的计划。</p>
        </template>
        <p v-if="planError && savePlan" class="study-error" role="alert">{{ planError }}</p>
        <div class="study-dialog-actions">
          <button class="study-secondary" type="button" @click="dialog?.close()">取消</button>
          <button class="study-action" type="submit">
            {{ !savePlan ? '直接开始' : addToCalendar ? '保存计划并加入日历' : '保存计划并学习' }}
          </button>
        </div>
      </form>
    </dialog>
  </div>
</template>

<style scoped>
.learning-dashboard {
  --study-accent: #177a70;
  --study-accent-soft: #ddf5ef;
  --study-pending: #a16207;
  --study-complete: #166534;
  --study-complete-soft: #dcfce7;
  --study-panel: var(--vp-c-bg);
  max-width: 1480px;
  margin: 56px auto 0;
  padding-inline: clamp(20px, 4.8vw, 72px);
}

.dark .learning-dashboard {
  --study-accent: #77e0cd;
  --study-accent-soft: #1b3837;
  --study-pending: #fbbf24;
  --study-complete: #86efac;
  --study-complete-soft: #173522;
  --study-panel: var(--vp-c-bg-soft);
}

.learning-dashboard section {
  scroll-margin-top: calc(var(--vp-nav-height, 64px) + 16px);
}

.study-section-header,
.study-month-header,
.study-task-header,
.study-recent {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.study-section-header {
  margin-bottom: 16px;
}

.study-section-header h2,
.study-dialog h2 {
  color: var(--vp-c-text-1);
  font-size: clamp(1.4rem, 2.5vw, 1.85rem);
  font-weight: 700;
  letter-spacing: -.025em;
  line-height: 1.25;
}

.study-text-link,
.study-task-list a,
.study-steps a {
  color: var(--study-accent);
  text-underline-offset: 3px;
}

.study-text-link:hover,
.study-task-list a:hover,
.study-steps a:hover {
  text-decoration: underline;
}

.study-recent {
  margin-bottom: 16px;
  padding: 14px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--study-panel);
}

.study-recent-content,
.study-card,
.study-task-list a,
.study-task-list li > span {
  min-width: 0;
  overflow-wrap: anywhere;
}

.study-caption,
.study-card-summary p {
  color: var(--vp-c-text-2);
}

.study-recent-title,
.study-card h3 {
  color: var(--vp-c-text-1);
  font-size: 1.035rem;
  font-weight: 650;
}

.study-caption,
.study-action,
.study-secondary,
.study-remove,
.study-progress,
.study-steps {
  font-size: .875rem;
}

.study-action,
.study-secondary,
.study-remove {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: fit-content;
  min-height: 38px;
  padding: 4px 11px;
  border-radius: 7px;
  flex-shrink: 0;
  white-space: nowrap;
  font-weight: 620;
}

.study-action {
  color: var(--study-accent);
  background: var(--study-accent-soft);
}

.study-action:hover:not(:disabled) {
  box-shadow: inset 0 0 0 1px var(--study-accent);
}

.study-secondary {
  border: 1px solid var(--vp-c-divider);
  color: var(--vp-c-text-1);
}

.study-secondary:hover {
  background: var(--vp-c-bg-alt);
}

.study-remove {
  color: var(--vp-c-danger-1);
}

.study-remove:hover {
  background: var(--vp-c-danger-soft);
}

.study-action:disabled {
  opacity: .48;
}

.study-path-grid,
.study-calendar-grid {
  display: grid;
  gap: 14px;
}

.study-path-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.study-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--study-panel);
}

.study-card-summary {
  flex: 1;
}

.study-card-summary p {
  margin-top: 4px;
}

.study-progress {
  display: flex;
  align-items: center;
  gap: 9px;
  color: var(--vp-c-text-2);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.study-progress progress {
  width: 100%;
  height: 6px;
  overflow: hidden;
  border: 0;
  border-radius: 5px;
  appearance: none;
  background: var(--vp-c-divider);
}

.study-progress progress::-webkit-progress-bar { background: var(--vp-c-divider); }
.study-progress progress::-webkit-progress-value { background: var(--study-accent); }
.study-progress progress::-moz-progress-bar { background: var(--study-accent); }

.study-steps summary {
  width: fit-content;
  color: var(--vp-c-text-2);
  cursor: pointer;
}

.study-steps ol {
  margin: 8px 0 0 1.25em;
  padding: 0;
  list-style: decimal;
}

.study-steps li + li {
  margin-top: 3px;
}

.study-steps .study-caption {
  margin-left: 6px;
}

.study-calendar {
  margin-top: 38px;
}

.study-calendar-grid {
  grid-template-columns: minmax(0, .9fr) minmax(0, 1.1fr);
}

.study-month-buttons {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.study-month-buttons button {
  min-height: 34px;
  padding-inline: 7px;
}

.study-month {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 4px;
  text-align: center;
}

.study-weekday {
  padding-bottom: 2px;
  color: var(--vp-c-text-2);
  font-size: .875rem;
  text-decoration: none;
}

.study-day {
  position: relative;
  min-height: 39px;
  padding-bottom: 4px;
  border: 1px solid transparent;
  border-radius: 7px;
  color: var(--vp-c-text-1);
  font-variant-numeric: tabular-nums;
}

.study-day:hover {
  background: var(--vp-c-bg-alt);
}

.study-day[aria-current="date"] {
  border-color: var(--study-accent);
}

.study-day[aria-pressed="true"] {
  color: var(--study-accent);
  background: var(--study-accent-soft);
  font-weight: 700;
}

.study-day[data-task-state="completed"] {
  color: var(--study-complete);
  background: var(--study-complete-soft);
}

.study-day[data-task-state="completed"][aria-pressed="true"] {
  box-shadow: inset 0 0 0 1px var(--study-complete);
}

.study-day-marker {
  position: absolute;
  right: 6px;
  bottom: 5px;
  width: 6px;
  height: 6px;
  border: 1px solid var(--study-pending);
  border-radius: 50%;
}

.study-day[data-task-state="in-progress"] .study-day-marker {
  background: var(--study-pending);
}

.study-day[data-task-state="completed"] .study-day-marker {
  width: 9px;
  height: 5px;
  border: 0;
  border-left: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  border-radius: 0;
  transform: rotate(-45deg);
}

.study-task-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.study-task-list li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
}

.study-task-list li + li {
  border-top: 1px solid var(--vp-c-divider);
}

.study-task-done a,
.study-task-done > span {
  color: var(--study-complete);
  text-decoration: line-through;
}

.study-task-count-done {
  color: var(--study-complete);
}

.study-task-form {
  margin-top: auto;
}

.study-task-form label,
.study-plan-fields label {
  color: var(--vp-c-text-1);
  font-weight: 600;
}

.study-task-form div,
.study-plan-fields {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.study-plan-fields {
  flex-wrap: wrap;
}

.study-plan-fields label {
  display: grid;
  gap: 4px;
}

.study-plan-fields > p {
  flex-basis: 100%;
}

.study-task-form input,
.study-plan-fields input,
.study-plan-fields select {
  width: 100%;
  min-width: 0;
  min-height: 38px;
  padding: 5px 9px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 7px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  font: inherit;
}

.study-opt-in input,
.study-task-list input {
  width: 1rem;
  height: 1rem;
  margin: 0;
  accent-color: var(--study-accent);
}

.study-task-done input {
  accent-color: var(--study-complete);
}

.study-dialog {
  width: min(440px, calc(100% - 28px));
  max-height: calc(100dvh - 28px);
  margin: auto;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  box-shadow: 0 14px 38px #17263730;
}

.study-dialog::backdrop {
  background: #18263370;
}

.study-dialog form {
  display: grid;
  gap: 13px;
}

.study-opt-in {
  display: flex;
  align-items: center;
  gap: 8px;
}

.study-error {
  color: var(--vp-c-danger-1);
}

.study-dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: end;
  gap: 8px;
}

.learning-dashboard :is(a, button, input, select, summary):focus-visible {
  outline: 2px solid var(--study-accent);
  outline-offset: 2px;
}

@media (max-width: 850px) {
  .learning-dashboard { margin-top: 38px; }
  .study-path-grid,
  .study-calendar-grid { grid-template-columns: minmax(0, 1fr); }
}

@media (max-width: 560px) {
  .learning-dashboard { padding-inline: 15px; }
  .study-action, .study-secondary { padding-inline: 8px; }
  .study-card { padding: 13px; }
}
</style>
