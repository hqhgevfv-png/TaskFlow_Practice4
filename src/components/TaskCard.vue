
<script setup>
import { computed } from 'vue'
import StatusBadge from './StatusBadge.vue'
import PriorityBadge from './PriorityBadge.vue'

const props = defineProps({
  task: {
    type: Object,
    required: true,
  },
  projectTitle: {
    type: String,
    default: 'Загальні',
  },
  showManagementActions: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits([
  'status-change',
  'priority-change',
  'edit',
  'delete',
])

const statusOrder = ['todo', 'progress', 'done']
const priorityOrder = ['low', 'medium', 'high']

const statusActionText = computed(() => {
  const nextStatus =
    statusOrder[(statusOrder.indexOf(props.task.status) + 1) % statusOrder.length]

  return {
    progress: 'Почати виконання',
    done: 'Позначити виконаним',
    todo: 'Повернути в заплановані',
  }[nextStatus]
})

const formattedDate = computed(() => {
  if (!props.task.dueDate) return 'Не вказано'

  return new Date(`${props.task.dueDate}T00:00:00`).toLocaleDateString('uk-UA')
})

function changeStatus() {
  const currentIndex = statusOrder.indexOf(props.task.status)
  const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length]

  emit('status-change', {
    id: props.task.id,
    status: nextStatus,
  })
}

function changePriority() {
  const currentIndex = priorityOrder.indexOf(props.task.priority)
  const nextPriority =
    priorityOrder[(currentIndex + 1) % priorityOrder.length]

  emit('priority-change', {
    id: props.task.id,
    priority: nextPriority,
  })
}
</script>

<template>
  <article class="tf5-task-card">
    <div class="tf5-task-card__header">
      <h3>{{ task.title }}</h3>
      <StatusBadge :status="task.status" />
    </div>

    <p v-if="task.description" class="tf5-task-card__description">
      {{ task.description }}
    </p>

    <div class="tf5-task-card__meta">
      <span>Проєкт: {{ projectTitle }}</span>
      <span>Термін: {{ formattedDate }}</span>
      <PriorityBadge :priority="task.priority" />
    </div>

    <div v-if="showManagementActions" class="tf5-task-card__actions">
      <button type="button" class="tf5-btn" @click="changeStatus">
        {{ statusActionText }}
      </button>

      <button type="button" class="tf5-btn" @click="changePriority">
        Змінити пріоритет
      </button>

      <button type="button" class="tf5-btn" @click="emit('edit', task)">
        Редагувати
      </button>

      <button
        type="button"
        class="tf5-btn tf5-btn--danger"
        @click="emit('delete', task.id)"
      >
        Видалити
      </button>
    </div>
  </article>
</template>
