<script setup lang="ts">
const props = defineProps<{
  modelValue: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [color: string];
}>();

const colors = [
  '#ef4444', // red-500
  '#f97316', // orange-500
  '#f59e0b', // amber-500
  '#84cc16', // lime-500
  '#10b981', // emerald-500
  '#06b6d4', // cyan-500
  '#3b82f6', // blue-500
  '#6366f1', // indigo-500
  '#8b5cf6', // violet-500
  '#d946ef', // fuchsia-500
  '#f43f5e', // rose-500
  '#64748b', // slate-500
];
</script>

<template>
  <div class="grid grid-cols-4 gap-2 p-2">
    <button
      v-for="color in colors"
      :key="color"
      type="button"
      class="w-6 h-6 rounded-full border border-gray-200 dark:border-gray-700 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
      :style="{ backgroundColor: color }"
      :class="{ 'ring-2 ring-offset-2 ring-primary-500 dark:ring-offset-gray-800': modelValue === color }"
      @click="emit('update:modelValue', color)"
    />
  </div>
</template>
