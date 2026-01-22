<script setup lang="ts">
import { useUiStore } from '@/stores';
import Toast from '@/components/common/Toast.vue';

const uiStore = useUiStore();
</script>

<template>
  <div class="h-screen flex overflow-hidden bg-gray-50 dark:bg-gray-900">
    <!-- Mobile sidebar backdrop -->
    <div
      v-if="uiStore.sidebarOpen"
      class="fixed inset-0 z-40 bg-black/50 lg:hidden"
      @click="uiStore.closeSidebar()"
    />

    <!-- Sidebar -->
    <aside
      class="fixed inset-y-0 left-0 z-50 w-72 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-200 ease-in-out lg:relative lg:translate-x-0"
      :class="uiStore.sidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <slot name="sidebar" />
    </aside>

    <!-- Main content -->
    <main class="flex-1 flex flex-col overflow-hidden">
      <!-- Mobile header -->
      <header class="lg:hidden flex items-center h-14 px-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <button
          type="button"
          class="btn-ghost p-2 -ml-2"
          aria-label="Open sidebar"
          @click="uiStore.toggleSidebar()"
        >
          <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <span class="ml-3 font-semibold text-gray-900 dark:text-white">TaskFlow</span>
      </header>

      <!-- Page content -->
      <div class="flex-1 overflow-hidden">
        <slot name="content" />
      </div>
    </main>

    <!-- Toast notifications -->
    <Toast v-if="uiStore.toast" :toast="uiStore.toast" @close="uiStore.hideToast()" />
  </div>
</template>
