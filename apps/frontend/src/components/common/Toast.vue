<script setup lang="ts">
defineProps<{
  toast: {
    message: string;
    type: 'success' | 'error' | 'info';
  };
}>();

const emit = defineEmits<{
  close: [];
}>();

const iconColors = {
  success: 'text-green-500',
  error: 'text-red-500',
  info: 'text-blue-500',
};

const bgColors = {
  success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
  error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
  info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
};
</script>

<template>
  <div class="fixed bottom-4 right-4 z-50 fade-in">
    <div
      class="flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border"
      :class="bgColors[toast.type]"
    >
      <!-- Icon -->
      <svg
        v-if="toast.type === 'success'"
        class="w-5 h-5"
        :class="iconColors[toast.type]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
      <svg
        v-else-if="toast.type === 'error'"
        class="w-5 h-5"
        :class="iconColors[toast.type]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
      <svg
        v-else
        class="w-5 h-5"
        :class="iconColors[toast.type]"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>

      <!-- Message -->
      <span class="text-sm font-medium text-gray-900 dark:text-white">
        {{ toast.message }}
      </span>

      <!-- Close button -->
      <button
        type="button"
        class="ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
        @click="emit('close')"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  </div>
</template>
