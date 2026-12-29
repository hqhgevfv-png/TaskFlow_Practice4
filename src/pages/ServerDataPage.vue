
<template>
  <f7-page name="server-data">
    <f7-navbar title="Cloudflare D1 — Серверні дані" back-link="Назад" />

    <f7-block class="server-data">
      <header class="hero">
        <span>TASKFLOW / CLOUD DATABASE</span>
        <h1>Керування даними</h1>
        <p>Проєкти та завдання · Cloudflare D1</p>
      </header>

      <p v-if="error" class="message error">{{ error }}</p>
      <p v-if="success" class="message success">{{ success }}</p>

      <div class="section-heading">
        <h2>Проєкти</h2>
        <button type="button" class="btn blue" :disabled="busy" @click="load">
          Оновити дані
        </button>
      </div>

      <section id="project-form" class="form-card">
        <h3>{{ projectId ? 'Редагування проєкту' : 'Створити проєкт' }}</h3>
        <form @submit.prevent="saveProject">
          <label>Назва проєкту
            <input v-model="project.name" required maxlength="100" placeholder="Назва проєкту">
          </label>
          <label>Опис
            <textarea v-model="project.description" placeholder="Опис проєкту"></textarea>
          </label>
          <div class="actions">
            <button type="submit" class="btn blue" :disabled="busy">
              {{ projectId ? 'Зберегти зміни' : 'Створити проєкт' }}
            </button>
            <button type="button" class="btn grey" @click="resetProject">Скасувати</button>
          </div>
        </form>
      </section>

      <div class="stats">
        <div class="stat">
          <span>Проєктів</span>
          <strong>{{ projects.length }}</strong>
        </div>
        <div class="stat">
          <span>Завдань</span>
          <strong>{{ tasks.length }}</strong>
        </div>
      </div>

      <div class="cards">
        <article v-for="p in projects" :key="p.id" class="data-card">
          <span class="eyebrow">PROJECT</span>
          <h3>{{ p.name }}</h3>
          <p>{{ p.description || 'Без опису' }}</p>
          <div class="actions">
            <button type="button" class="btn grey" @click="editProject(p)">Редагувати</button>
            <button type="button" class="btn red" @click="removeProject(p)">Видалити</button>
          </div>
        </article>
      </div>

      <div class="section-heading">
        <h2>Завдання</h2>
        <span class="count">{{ tasks.length }} записів</span>
      </div>

      <section id="task-form" class="form-card">
        <h3>{{ taskId ? 'Редагування завдання' : 'Створити завдання' }}</h3>
        <form @submit.prevent="saveTask">
          <label>Назва завдання
            <input v-model="task.title" required maxlength="150" placeholder="Назва завдання">
          </label>
          <label>Опис
            <textarea v-model="task.description" placeholder="Опис завдання"></textarea>
          </label>

          <div class="two-columns">
            <label>Статус
              <select v-model="task.status">
                <option value="todo">До виконання</option>
                <option value="in_progress">У роботі</option>
                <option value="done">Виконано</option>
              </select>
            </label>
            <label>Пріоритет
              <select v-model="task.priority">
                <option value="low">Низький</option>
                <option value="medium">Середній</option>
                <option value="high">Високий</option>
              </select>
            </label>
          </div>

          <label>Проєкт
            <select v-model="task.projectId">
              <option value="">Без проєкту</option>
              <option v-for="p in projects" :key="p.id" :value="p.id">
                {{ p.name }}
              </option>
            </select>
          </label>

          <div class="actions">
            <button type="submit" class="btn blue" :disabled="busy">
              {{ taskId ? 'Зберегти зміни' : 'Створити завдання' }}
            </button>
            <button type="button" class="btn grey" @click="resetTask">Скасувати</button>
          </div>
        </form>
      </section>

      <div class="cards">
        <article v-for="t in tasks" :key="t.id" class="data-card">
          <div class="card-top">
            <span class="eyebrow">TASK</span>
            <span class="status" :class="t.status">{{ statusLabel(t.status) }}</span>
          </div>
          <h3>{{ t.title }}</h3>
          <p>{{ t.description || 'Без опису' }}</p>
          <div class="meta">
            <span>Пріоритет: {{ priorityLabel(t.priority) }}</span>
            <span>Проєкт: {{ projectName(t.projectId) }}</span>
          </div>
          <div class="actions">
            <button type="button" class="btn grey" @click="editTask(t)">Редагувати</button>
            <button type="button" class="btn red" @click="removeTask(t)">Видалити</button>
          </div>
        </article>
      </div>

      <p v-if="!projects.length" class="empty">Проєктів поки немає.</p>
      <p v-if="!tasks.length" class="empty">Завдань поки немає.</p>

      <footer>TaskFlow · Cloudflare Workers · D1 Database</footer>
    </f7-block>
  </f7-page>
</template>

<script setup>
import { onMounted, ref, nextTick } from 'vue'
import { projectsApi, tasksApi } from '../services/d1-client.js'

const projects = ref([])
const tasks = ref([])
const busy = ref(false)
const error = ref('')
const success = ref('')
const projectId = ref(null)
const taskId = ref(null)

const newProject = () => ({ name: '', description: '' })

const newTask = () => ({
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  projectId: ''
})

const project = ref(newProject())
const task = ref(newTask())

async function execute(action, message) {
  if (busy.value) return

  busy.value = true
  error.value = ''
  success.value = ''

  try {
    await action()
    success.value = message
  } catch (e) {
    error.value = e.message || 'Сталася помилка'
  } finally {
    busy.value = false
  }
}

async function refresh() {
  const [p, t] = await Promise.all([
    projectsApi.list(),
    tasksApi.list()
  ])
  projects.value = p
  tasks.value = t
}

const load = () => execute(refresh, 'Дані оновлено.')
onMounted(load)

function resetProject() {
  projectId.value = null
  project.value = newProject()
}

function resetTask() {
  taskId.value = null
  task.value = newTask()
}

function scrollToForm(id) {
  nextTick(() => {
    const element = document.getElementById(id)
    if (!element) return

    const container = element.closest('.page-content')
    if (!container) return

    const top = element.getBoundingClientRect().top
      - container.getBoundingClientRect().top
      + container.scrollTop

    container.scrollTo({
      top: top - 20,
      behavior: 'smooth'
    })
  })
}

function editProject(p) {
  projectId.value = p.id
  project.value = {
    name: p.name,
    description: p.description || ''
  }
  scrollToForm('project-form')
}

function editTask(t) {
  taskId.value = t.id
  task.value = {
    title: t.title,
    description: t.description || '',
    status: t.status,
    priority: t.priority,
    projectId: t.projectId || ''
  }
  scrollToForm('task-form')
}

function projectName(id) {
  return projects.value.find(p => p.id === id)?.name || 'Без проєкту'
}

function statusLabel(s) {
  return {
    todo: 'До виконання',
    in_progress: 'У роботі',
    done: 'Виконано'
  }[s] || s
}

function priorityLabel(p) {
  return {
    low: 'Низький',
    medium: 'Середній',
    high: 'Високий'
  }[p] || p
}

const saveProject = () => execute(async () => {
  if (projectId.value) {
    await projectsApi.update(projectId.value, project.value)
  } else {
    await projectsApi.create(project.value)
  }

  resetProject()
  await refresh()
}, 'Проєкт збережено.')

const saveTask = () => execute(async () => {
  const payload = {
    ...task.value,
    projectId: task.value.projectId || null
  }

  if (taskId.value) {
    await tasksApi.update(taskId.value, payload)
  } else {
    await tasksApi.create(payload)
  }

  resetTask()
  await refresh()
}, 'Завдання збережено.')

function removeProject(p) {
  if (!window.confirm(`Видалити проєкт «${p.name}»?`)) return

  return execute(async () => {
    await projectsApi.remove(p.id)
    if (projectId.value === p.id) resetProject()
    await refresh()
  }, 'Проєкт видалено.')
}

function removeTask(t) {
  if (!window.confirm(`Видалити завдання «${t.title}»?`)) return

  return execute(async () => {
    await tasksApi.remove(t.id)
    if (taskId.value === t.id) resetTask()
    await refresh()
  }, 'Завдання видалено.')
}
</script>

<style>
.server-data {
  max-width: 1050px;
  margin: auto;
  padding: 20px 16px 45px;
  color: #edf4ff !important;
}

.server-data .hero {
  padding: 26px;
  margin-bottom: 26px;
  border-radius: 15px;
  background: #183554;
  border: 1px solid #3c5877;
}

.server-data .hero span,
.server-data .eyebrow {
  color: #67c5ff;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 1.3px;
}

.server-data .hero h1 {
  color: #fff !important;
  font-size: 27px;
  margin: 12px 0;
}

.server-data .hero p,
.server-data .data-card p {
  color: #c4d2e5 !important;
}

.server-data .section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 25px 0 15px;
  background: transparent !important;
}

.server-data .section-heading h2 {
  color: #fff !important;
  background: transparent !important;
  font-size: 22px;
  font-weight: 800;
  margin: 0;
}

.server-data .form-card,
.server-data .data-card,
.server-data .stat {
  background: #17263b !important;
  border: 1px solid #405775;
  border-radius: 12px;
  padding: 19px;
  margin: 14px 0;
}

.server-data .form-card h3,
.server-data .data-card h3 {
  color: #fff !important;
  background: transparent !important;
  margin: 0 0 15px;
  font-size: 18px;
}

.server-data form {
  display: grid;
  gap: 14px;
}

.server-data label {
  display: grid;
  gap: 7px;
  color: #dce8f8 !important;
  font-size: 13px;
}

.server-data input,
.server-data textarea,
.server-data select {
  width: 100%;
  box-sizing: border-box;
  min-height: 44px;
  padding: 11px;
  border: 1px solid #526985 !important;
  border-radius: 8px;
  background: #0d192b !important;
  color: #fff !important;
  font-size: 14px;
}

.server-data textarea {
  min-height: 70px;
}

.server-data input::placeholder,
.server-data textarea::placeholder {
  color: #9aabc1 !important;
}

.server-data .two-columns,
.server-data .stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.server-data .stat span {
  color: #b9c9dd;
}

.server-data .stat strong {
  display: block;
  color: #fff;
  font-size: 27px;
  margin-top: 8px;
}

.server-data .cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 14px;
}

.server-data .actions {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 10px;
}

.server-data .btn {
  min-height: 42px;
  padding: 10px 16px;
  border: 0 !important;
  border-radius: 8px;
  color: white !important;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.server-data .blue {
  background: #2563eb !important;
}

.server-data .grey {
  background: #3b506d !important;
}

.server-data .red {
  background: #b8324d !important;
}

.server-data .status,
.server-data .count {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 20px;
  background: #29415f;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

.server-data .status.done {
  background: #146348;
}

.server-data .status.in_progress {
  background: #805b1d;
}

.server-data .meta {
  display: grid;
  gap: 7px;
  color: #b9c9dd;
  font-size: 12px;
  margin: 14px 0;
}

.server-data .message {
  padding: 12px;
  border-radius: 8px;
}

.server-data .success {
  color: #b7f7d9;
  background: #12513c;
}

.server-data .error {
  color: #ffd0d0;
  background: #642c3b;
}

.server-data .empty {
  padding: 14px;
  color: #c4d2e5;
}

.server-data footer {
  margin-top: 35px;
  padding-top: 20px;
  border-top: 1px solid #405775;
  text-align: center;
  color: #9aabc1;
  font-size: 12px;
}

@media (max-width: 600px) {
  .server-data .two-columns,
  .server-data .stats {
    grid-template-columns: 1fr;
  }
}
</style>
