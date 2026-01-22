<script setup lang="ts">
import { ref } from 'vue';
import type { ListWithTaskCount, SortMode } from '@taskflow/shared';
import { useListsStore, useUiStore } from '@/stores';
import { useRouter } from 'vue-router';
import ColorPicker from '@/components/common/ColorPicker.vue';

const props = defineProps<{
  list: ListWithTaskCount;
  sortMode: SortMode;
}>();

const emit = defineEmits<{
  sortChange: [mode: SortMode];
}>();

const router = useRouter();
const listsStore = useListsStore();
const uiStore = useUiStore();

const isEditing = ref(false);
const editName = ref(props.list.name);
const showMenu = ref(false);
const showSortMenu = ref(false);
const showColorMenu = ref(false);

const sortOptions: { value: SortMode; label: string }[] = [
  { value: 'custom', label: 'Custom Order' },
  { value: 'date', label: 'Date Created' },
  { value: 'alphabetical', label: 'Alphabetical' },
];

function startEditing() {
  editName.value = props.list.name;
  isEditing.value = true;
  showMenu.value = false;
  showColorMenu.value = false;
}

async function saveEdit() {
  if (editName.value.trim() && editName.value !== props.list.name) {
    try {
      await listsStore.updateList(props.list.id, { name: editName.value.trim() });
    } catch (error) {
      uiStore.showToast('Failed to rename list', 'error');
    }
  }
  isEditing.value = false;
}

async function updateColor(color: string) {
  try {
    await listsStore.updateList(props.list.id, { color });
    showColorMenu.value = false;
  } catch (error) {
    uiStore.showToast('Failed to update list color', 'error');
  }
}

async function deleteList() {
  if (confirm(`Delete "${props.list.name}" and all its tasks?`)) {
    try {
      await listsStore.deleteList(props.list.id);
      router.push('/');
      uiStore.showToast('List deleted', 'success');
    } catch (error) {
      uiStore.showToast('Failed to delete list', 'error');
    }
  }
  showMenu.value = false;
}

function selectSortMode(mode: SortMode) {
  emit('sortChange', mode);
  showSortMenu.value = false;
}
</script>

<template>
  <header class="flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
    <!-- List color dot (editable) -->
    <div class="relative">
      <button 
        class="color-dot w-4 h-4 hover:scale-125 transition-transform" 
        :style="{ backgroundColor: list.color }"
        @click="showColorMenu = !showColorMenu"
      />
      <div
        v-if="showColorMenu"
        class="absolute left-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50 p-2"
        @click.stop
      >
        <ColorPicker
          :model-value="list.color"
          @update:model-value="updateColor"
        />
      </div>
    </div>

    <!-- List name (editable) -->
    <div class="flex-1 min-w-0">
      <input
        v-if="isEditing"
        v-model="editName"
        type="text"
        class="input py-1 px-2 text-lg font-semibold"
        autofocus
        @blur="saveEdit"
        @keyup.enter="saveEdit"
        @keyup.escape="isEditing = false"
      />
      <h1 v-else class="text-lg font-semibold text-gray-900 dark:text-white truncate">
        {{ list.name }}
      </h1>
    </div>

    <!-- Sort menu -->
    <div class="relative">
      <button
        type="button"
        class="btn-ghost p-2"
        title="Sort tasks"
        @click="showSortMenu = !showSortMenu"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h13M3 8h9M3 12h5m0 8l4-4m0 0l4 4m-4-4v12" />
        </svg>
      </button>

      <div
        v-if="showSortMenu"
        class="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50"
        @click.stop
      >
        <div class="py-1">
          <button
            v-for="option in sortOptions"
            :key="option.value"
            type="button"
            class="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
            :class="sortMode === option.value ? 'text-primary-600 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'"
            @click="selectSortMode(option.value)"
          >
            <svg
              v-if="sortMode === option.value"
              class="w-4 h-4"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
            <span :class="sortMode !== option.value && 'ml-6'">{{ option.label }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- More menu -->
    <div class="relative">
      <button
        type="button"
        class="btn-ghost p-2"
        title="More options"
        @click="showMenu = !showMenu"
      >
        <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
        </svg>
      </button>

      <div
        v-if="showMenu"
        class="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50"
        @click.stop
      >
        <div class="py-1">
          <button
            type="button"
            class="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            @click="startEditing"
          >
            Rename List
          </button>
          <button
            type="button"
            class="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
            @click="deleteList"
          >
            Delete List
          </button>
        </div>
      </div>
    </div>
  </header>

  <!-- Click outside to close menus -->
  <div
    v-if="showMenu || showSortMenu || showColorMenu"
    class="fixed inset-0 z-40"
    @click="showMenu = false; showSortMenu = false; showColorMenu = false"
  />
</template>
