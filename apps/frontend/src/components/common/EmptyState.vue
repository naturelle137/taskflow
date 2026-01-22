<script setup lang="ts">
defineProps<{
  title: string;
  description: string;
  actionLabel?: string;
  icon?: 'clipboard' | 'list' | 'default';
}>();

const emit = defineEmits<{
  action: [];
}>();
</script>

<template>
  <div class="text-center py-12 px-4">
    <!-- Icon -->
    <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
      <svg
        v-if="icon === 'clipboard'"
        class="w-8 h-8 text-gray-400 dark:text-gray-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
      </svg>
      <svg
        v-else
        class="w-8 h-8 text-gray-400 dark:text-gray-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
      </svg>
    </div>

    <!-- Title -->
    <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-1">
      {{ title }}
    </h3>

    <!-- Description -->
    <p class="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">
      {{ description }}
    </p>

    <!-- Action button -->
    <button
      v-if="actionLabel"
      type="button"
      class="btn-primary"
      data-testid="add-task-button"
      @click="emit('action')"
    >
      {{ actionLabel }}
    </button>
  </div>
</template>
