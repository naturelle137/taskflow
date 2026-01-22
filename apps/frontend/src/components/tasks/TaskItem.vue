<script setup lang="ts">
import type { Task } from '@taskflow/shared';
import { format, isPast, isToday } from 'date-fns';
import { computed } from 'vue';

const props = defineProps<{
  task: Task;
  showDragHandle?: boolean;
}>();

const emit = defineEmits<{
  toggle: [];
  delete: [];
  edit: [];
}>();

const formattedDueDate = computed(() => {
  if (!props.task.dueDate) return null;
  const date = new Date(props.task.dueDate);
  if (isToday(date)) return 'Today';
  return format(date, 'MMM d');
});

const isOverdue = computed(() => {
  if (!props.task.dueDate || props.task.completed) return false;
  return isPast(new Date(props.task.dueDate)) && !isToday(new Date(props.task.dueDate));
});
</script>

<template>
  <div
    class="task-item"
    :class="{ completed: task.completed }"
    data-testid="task-item"
  >
    <!-- Drag handle -->
    <div v-if="showDragHandle" class="drag-handle">
      <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
        <path d="M7 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 2zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 7 14zm6-8a2 2 0 1 0-.001-4.001A2 2 0 0 0 13 6zm0 2a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 8zm0 6a2 2 0 1 0 .001 4.001A2 2 0 0 0 13 14z" />
      </svg>
    </div>

    <!-- Checkbox -->
    <button
      type="button"
      class="flex-shrink-0"
      :data-testid="`task-checkbox-${task.title}`"
      @click="emit('toggle')"
    >
      <input
        type="checkbox"
        class="checkbox"
        :checked="task.completed"
        tabindex="-1"
        @click.prevent
      />
    </button>

    <!-- Task content -->
    <div class="flex-1 min-w-0 cursor-pointer" @click="emit('edit')">
      <div class="flex items-center gap-2">
        <p class="task-title text-gray-900 dark:text-white truncate">
          {{ task.title }}
        </p>
        <!-- Priority marker -->
        <span
          v-if="task.priority !== 'medium'"
          class="priority-tag"
          :class="`priority-${task.priority}`"
        >
          {{ task.priority }}
        </span>
      </div>
      <div v-if="task.description || task.dueDate" class="flex items-center gap-2 mt-0.5">
        <span
          v-if="formattedDueDate"
          class="text-xs"
          :class="isOverdue ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'"
        >
          {{ formattedDueDate }}
        </span>
        <span v-if="task.description" class="text-xs text-gray-400 truncate max-w-[200px]">
          {{ task.description }}
        </span>
      </div>
    </div>

    <!-- Delete button -->
    <button
      type="button"
      class="btn-ghost p-2 opacity-0 group-hover:opacity-100 hover:opacity-100 focus:opacity-100"
      title="Delete task"
      @click.stop="emit('delete')"
    >
      <svg class="w-4 h-4 text-gray-400 hover:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.task-item:hover .btn-ghost {
  opacity: 1;
}

.priority-tag {
  @apply px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider;
}

.priority-high {
  @apply bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400;
}

.priority-low {
  @apply bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400;
}
</style>
