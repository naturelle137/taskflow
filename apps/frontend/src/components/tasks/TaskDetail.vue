<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import type { Task, UpdateTaskInput, TaskPriority } from '@taskflow/shared';

const props = defineProps<{
  task: Task;
  isOpen: boolean;
}>();

const emit = defineEmits<{
  close: [];
  save: [id: string, updates: UpdateTaskInput];
}>();

const title = ref(props.task.title);
const description = ref(props.task.description || '');
const priority = ref<TaskPriority>(props.task.priority);
const dueDate = ref(props.task.dueDate ? new Date(props.task.dueDate).toISOString().split('T')[0] : '');

const handleSave = () => {
  const updates: UpdateTaskInput = {};
  
  if (title.value !== props.task.title) updates.title = title.value;
  if (description.value !== (props.task.description || '')) updates.description = description.value || null;
  if (priority.value !== props.task.priority) updates.priority = priority.value;
  
  const currentDueDateStr = props.task.dueDate ? new Date(props.task.dueDate).toISOString().split('T')[0] : '';
  if (dueDate.value !== currentDueDateStr) {
    updates.dueDate = dueDate.value || null;
  }

  if (Object.keys(updates).length > 0) {
    emit('save', props.task.id, updates);
  }
  emit('close');
};

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.isOpen) {
    emit('close');
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});
</script>

<template>
  <div v-if="isOpen" class="modal-overlay" @click.self="emit('close')">
    <div class="modal-container slide-up">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-bold text-gray-900 dark:text-white">Task Details</h2>
        <button class="btn-ghost p-1" @click="emit('close')">
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div class="space-y-4">
        <!-- Title -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
          <input
            v-model="title"
            type="text"
            class="input w-full text-lg"
            placeholder="What needs to be done?"
          />
        </div>

        <!-- Description -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
          <textarea
            v-model="description"
            class="input w-full min-h-[120px] resize-none py-2"
            placeholder="Add details..."
          ></textarea>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <!-- Priority -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Priority</label>
            <select v-model="priority" class="input w-full appearance-none bg-no-repeat bg-[right_0.5rem_center] bg-[length:1.25rem_1.25rem]">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <!-- Due Date -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Due Date</label>
            <input
              v-model="dueDate"
              type="date"
              class="input w-full"
            />
          </div>
        </div>
      </div>

      <div class="mt-8 flex gap-3">
        <button class="btn btn-primary flex-1 py-3" @click="handleSave">Save Changes</button>
        <button class="btn btn-ghost flex-1 py-3" @click="emit('close')">Cancel</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  @apply fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4;
}

.modal-container {
  @apply bg-white dark:bg-gray-800 w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl;
}

select.input {
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
}
</style>
