<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useListsStore, useUiStore } from '@/stores';
import AppLayout from '@/components/layout/AppLayout.vue';
import ListSidebar from '@/components/lists/ListSidebar.vue';
import EmptyState from '@/components/common/EmptyState.vue';

const router = useRouter();
const listsStore = useListsStore();
const uiStore = useUiStore();

onMounted(async () => {
  try {
    await listsStore.fetchLists();
    
    // If we have lists, navigate to the first one
    if (listsStore.sortedLists.length > 0) {
      router.push({ name: 'list', params: { id: listsStore.sortedLists[0]!.id } });
    }
  } catch (error) {
    uiStore.showToast('Failed to load lists', 'error');
  }
});

async function handleCreateList() {
  try {
    const list = await listsStore.createList({ name: 'New List' });
    router.push({ name: 'list', params: { id: list.id } });
  } catch (error) {
    uiStore.showToast('Failed to create list', 'error');
  }
}
</script>

<template>
  <AppLayout>
    <template #sidebar>
      <ListSidebar />
    </template>

    <template #content>
      <div class="h-full flex items-center justify-center p-8">
        <EmptyState
          v-if="!listsStore.loading && listsStore.sortedLists.length === 0"
          title="Welcome to TaskFlow!"
          description="Create your first list to get started organizing your tasks."
          action-label="Create List"
          @action="handleCreateList"
        />
        <div v-else-if="listsStore.loading" class="text-gray-500">
          Loading...
        </div>
        <div v-else class="text-gray-500">
          Select a list from the sidebar to view tasks
        </div>
      </div>
    </template>
  </AppLayout>
</template>
