<script setup lang="ts">
import { ref } from 'vue';

const emit = defineEmits<{
  submit: [title: string];
}>();

const title = ref('');

function handleSubmit() {
  const trimmed = title.value.trim();
  if (trimmed) {
    emit('submit', trimmed);
    title.value = '';
  }
}
</script>

<template>
  <form class="flex items-center gap-3" @submit.prevent="handleSubmit">
    <div class="flex-shrink-0 w-6 h-6 flex items-center justify-center">
      <svg class="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
      </svg>
    </div>
    <input
      v-model="title"
      type="text"
      placeholder="Add a task..."
      class="input flex-1"
      data-testid="task-title-input"
    />
    <button
      type="submit"
      class="btn-primary"
      :disabled="!title.trim()"
      data-testid="save-task-button"
    >
      Add
    </button>
  </form>
</template>
