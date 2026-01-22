<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router';
import { useListsStore, useUiStore } from '@/stores';

const router = useRouter();
const route = useRoute();
const listsStore = useListsStore();
const uiStore = useUiStore();

async function handleCreateList() {
  try {
    const list = await listsStore.createList({ name: 'New List' });
    router.push({ name: 'list', params: { id: list.id } });
    uiStore.closeSidebar();
  } catch (error) {
    uiStore.showToast('Failed to create list', 'error');
  }
}

function selectList(id: string) {
  router.push({ name: 'list', params: { id } });
  uiStore.closeSidebar();
}

function goToSettings() {
  router.push({ name: 'settings' });
  uiStore.closeSidebar();
}
</script>

<template>
  <div class="h-full flex flex-col">
    <!-- Logo -->
    <div class="flex items-center h-14 px-4 border-b border-gray-200 dark:border-gray-700">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
          <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <span class="font-semibold text-lg text-gray-900 dark:text-white">TaskFlow</span>
      </div>
    </div>

    <!-- Lists -->
    <div class="flex-1 overflow-y-auto p-3">
      <div class="flex items-center justify-between mb-2 px-2">
        <span class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          Lists
        </span>
        <button
          type="button"
          class="p-1 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          title="Create list"
          @click="handleCreateList"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <nav class="space-y-1">
        <button
          v-for="list in listsStore.sortedLists"
          :key="list.id"
          type="button"
          class="list-item w-full text-left"
          :class="{ active: route.params.id === list.id }"
          @click="selectList(list.id)"
        >
          <span class="color-dot" :style="{ backgroundColor: list.color }" />
          <span class="flex-1 truncate text-gray-900 dark:text-white">
            {{ list.name }}
          </span>
          <span class="text-sm text-gray-500 dark:text-gray-400">
            {{ list.taskCount }}
          </span>
        </button>
      </nav>

      <div v-if="listsStore.sortedLists.length === 0 && !listsStore.loading" class="py-8 text-center">
        <p class="text-sm text-gray-500 dark:text-gray-400 mb-3">No lists yet</p>
        <button type="button" class="btn-primary text-sm" @click="handleCreateList">
          Create List
        </button>
      </div>
    </div>

    <!-- Settings link -->
    <div class="p-3 border-t border-gray-200 dark:border-gray-700">
      <button
        type="button"
        class="list-item w-full text-left"
        :class="{ active: route.name === 'settings' }"
        @click="goToSettings"
      >
        <svg class="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span class="flex-1 text-gray-700 dark:text-gray-300">Settings</span>
      </button>
    </div>
  </div>
</template>
