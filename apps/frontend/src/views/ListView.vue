<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import draggable from 'vuedraggable';
import { useListsStore, useTasksStore, useUiStore } from '@/stores';
import type { Task, SortMode } from '@taskflow/shared';
import AppLayout from '@/components/layout/AppLayout.vue';
import ListSidebar from '@/components/lists/ListSidebar.vue';
import TaskItem from '@/components/tasks/TaskItem.vue';
import TaskInput from '@/components/tasks/TaskInput.vue';
import ListHeader from '@/components/lists/ListHeader.vue';
import EmptyState from '@/components/common/EmptyState.vue';
import TaskDetail from '@/components/tasks/TaskDetail.vue';
import type { UpdateTaskInput } from '@taskflow/shared';

const props = defineProps<{
  id: string;
}>();

const listsStore = useListsStore();
const tasksStore = useTasksStore();
const uiStore = useUiStore();

const localTasks = ref<Task[]>([]);
const isDragging = ref(false);
const editingTask = ref<Task | null>(null);
const isDetailOpen = ref(false);

const currentList = computed(() => listsStore.lists.find((l) => l.id === props.id));
const sortMode = computed<SortMode>(() => (currentList.value?.sortMode as SortMode) || 'custom');
const isCustomSort = computed(() => sortMode.value === 'custom');

// Watch for task changes from store
watch(
  () => tasksStore.getTasksByListId(props.id),
  (tasks) => {
    localTasks.value = [...tasks];
  },
  { immediate: true }
);

// Fetch tasks when list changes
watch(
  () => props.id,
  async (newId) => {
    if (newId) {
      listsStore.setCurrentList(newId);
      try {
        await tasksStore.fetchTasks(newId, sortMode.value);
      } catch (error) {
        uiStore.showToast('Failed to load tasks', 'error');
      }
    }
  },
  { immediate: true }
);

onMounted(async () => {
  if (listsStore.lists.length === 0) {
    await listsStore.fetchLists();
  }
});

async function handleCreateTask(title: string) {
  try {
    await tasksStore.createTask({ listId: props.id, title });
  } catch (error) {
    uiStore.showToast('Failed to create task', 'error');
  }
}

async function handleToggleComplete(task: Task) {
  try {
    await tasksStore.updateTask(task.id, { completed: !task.completed });
  } catch (error) {
    uiStore.showToast('Failed to update task', 'error');
  }
}

async function handleDeleteTask(task: Task) {
  try {
    await tasksStore.deleteTask(task.id, props.id);
    uiStore.showToast('Task deleted', 'success');
  } catch (error) {
    uiStore.showToast('Failed to delete task', 'error');
  }
}

async function handleDragEnd() {
  isDragging.value = false;
  
  const taskIds = localTasks.value.map((t) => t.id);
  tasksStore.setLocalTasks(props.id, localTasks.value);
  
  try {
    await tasksStore.reorderTasks(props.id, taskIds);
  } catch (error) {
    uiStore.showToast('Failed to save order', 'error');
    // Refresh to get the correct order
    await tasksStore.fetchTasks(props.id, sortMode.value);
  }
}

async function handleSortChange(newSortMode: SortMode) {
  try {
    await listsStore.updateList(props.id, { sortMode: newSortMode });
    await tasksStore.fetchTasks(props.id, newSortMode);
  } catch (error) {
    uiStore.showToast('Failed to change sort mode', 'error');
  }
}

function openEditModal(task: Task) {
  editingTask.value = task;
  isDetailOpen.value = true;
}

async function handleUpdateTaskDetail(id: string, updates: UpdateTaskInput) {
  try {
    await tasksStore.updateTask(id, updates);
    uiStore.showToast('Task updated', 'success');
  } catch (error) {
    uiStore.showToast('Failed to update task', 'error');
  }
}
</script>

<template>
  <AppLayout>
    <template #sidebar>
      <ListSidebar />
    </template>

    <template #content>
      <div class="h-full flex flex-col">
        <!-- Header -->
        <ListHeader
          v-if="currentList"
          :list="currentList"
          :sort-mode="sortMode"
          @sort-change="handleSortChange"
        />

        <!-- Task Input -->
        <div class="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <TaskInput @submit="handleCreateTask" />
        </div>

        <!-- Task List -->
        <div class="flex-1 overflow-y-auto">
          <template v-if="localTasks.length > 0">
            <draggable
              v-if="isCustomSort"
              v-model="localTasks"
              item-key="id"
              handle=".drag-handle"
              ghost-class="opacity-50"
              :animation="150"
              @start="isDragging = true"
              @end="handleDragEnd"
            >
              <template #item="{ element }">
                <TaskItem
                  :task="element"
                  :show-drag-handle="isCustomSort"
                  @toggle="handleToggleComplete(element)"
                  @delete="handleDeleteTask(element)"
                  @edit="openEditModal(element)"
                />
              </template>
            </draggable>

            <template v-else>
              <TaskItem
                v-for="task in localTasks"
                :key="task.id"
                :task="task"
                :show-drag-handle="false"
                @toggle="handleToggleComplete(task)"
                @delete="handleDeleteTask(task)"
                @edit="openEditModal(task)"
              />
            </template>
          </template>

          <EmptyState
            v-else-if="!tasksStore.loading"
            title="No tasks yet"
            description="Add your first task using the input above."
            icon="clipboard"
          />
        </div>
      </div>

      <!-- Task Detail Modal -->
      <TaskDetail
        v-if="editingTask"
        :task="editingTask"
        :is-open="isDetailOpen"
        @close="isDetailOpen = false"
        @save="handleUpdateTaskDetail"
      />
    </template>
  </AppLayout>
</template>
