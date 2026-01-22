<script setup lang="ts">
import { useUiStore } from '@/stores';
import AppLayout from '@/components/layout/AppLayout.vue';
import ListSidebar from '@/components/lists/ListSidebar.vue';

const uiStore = useUiStore();
</script>

<template>
  <AppLayout>
    <template #sidebar>
      <ListSidebar />
    </template>

    <template #content>
      <div class="max-w-2xl mx-auto p-6">
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-6">Settings</h1>

        <!-- Appearance Section -->
        <section class="card p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">Appearance</h2>
          
          <div class="flex items-center justify-between">
            <div>
              <p class="font-medium text-gray-900 dark:text-white">Dark Mode</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                Toggle between light and dark theme
              </p>
            </div>
            <button
              type="button"
              role="switch"
              :aria-checked="uiStore.darkMode"
              class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
              :class="uiStore.darkMode ? 'bg-primary-600' : 'bg-gray-200'"
              @click="uiStore.toggleDarkMode()"
            >
              <span
                class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                :class="uiStore.darkMode ? 'translate-x-5' : 'translate-x-0'"
              />
            </button>
          </div>
        </section>

        <!-- CalDAV Section (Phase 4) -->
        <section class="card p-6 mb-6">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">CalDAV Sync</h2>
          <p class="text-gray-500 dark:text-gray-400">
            CalDAV synchronization will be available in a future update.
          </p>
        </section>

        <!-- About Section -->
        <section class="card p-6">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">About</h2>
          <dl class="space-y-2">
            <div class="flex justify-between">
              <dt class="text-gray-500 dark:text-gray-400">Version</dt>
              <dd class="text-gray-900 dark:text-white">0.0.1</dd>
            </div>
            <div class="flex justify-between">
              <dt class="text-gray-500 dark:text-gray-400">License</dt>
              <dd class="text-gray-900 dark:text-white">MIT</dd>
            </div>
          </dl>
        </section>
      </div>
    </template>
  </AppLayout>
</template>
