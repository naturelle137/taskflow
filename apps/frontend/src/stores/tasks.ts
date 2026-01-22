import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Task, CreateTaskInput, UpdateTaskInput, SortMode } from '@taskflow/shared';
import { listsApi, tasksApi } from '@/api';
import { useListsStore } from './lists';

export const useTasksStore = defineStore('tasks', () => {
    // State
    const tasksByList = ref<Record<string, Task[]>>({});
    const loading = ref(false);
    const error = ref<string | null>(null);

    // Getters
    const getTasksByListId = computed(() => (listId: string) => tasksByList.value[listId] || []);

    // Actions
    async function fetchTasks(listId: string, sortMode?: SortMode) {
        loading.value = true;
        error.value = null;
        try {
            const tasks = await listsApi.getTasks(listId, { sort: sortMode });
            tasksByList.value[listId] = tasks;
            return tasks;
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to fetch tasks';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function createTask(input: CreateTaskInput) {
        loading.value = true;
        error.value = null;
        try {
            const task = await tasksApi.create(input);
            if (!tasksByList.value[input.listId]) {
                tasksByList.value[input.listId] = [];
            }
            tasksByList.value[input.listId]!.push(task);

            // Update task count in lists store
            const listsStore = useListsStore();
            listsStore.updateTaskCount(input.listId, 1);

            return task;
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to create task';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function updateTask(id: string, input: UpdateTaskInput) {
        loading.value = true;
        error.value = null;
        try {
            const updated = await tasksApi.update(id, input);

            // Find and update the task in the appropriate list
            for (const listId of Object.keys(tasksByList.value)) {
                const tasks = tasksByList.value[listId]!;
                const index = tasks.findIndex((t) => t.id === id);
                if (index >= 0) {
                    // If moving to different list
                    if (input.listId && input.listId !== listId) {
                        tasks.splice(index, 1);
                        if (!tasksByList.value[input.listId]) {
                            tasksByList.value[input.listId] = [];
                        }
                        tasksByList.value[input.listId]!.push(updated);

                        // Update task counts
                        const listsStore = useListsStore();
                        listsStore.updateTaskCount(listId, -1);
                        listsStore.updateTaskCount(input.listId, 1);
                    } else {
                        tasks[index] = updated;
                    }
                    break;
                }
            }

            return updated;
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to update task';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function deleteTask(id: string, listId: string) {
        loading.value = true;
        error.value = null;
        try {
            await tasksApi.delete(id);

            if (tasksByList.value[listId]) {
                tasksByList.value[listId] = tasksByList.value[listId]!.filter((t) => t.id !== id);
            }

            // Update task count
            const listsStore = useListsStore();
            listsStore.updateTaskCount(listId, -1);
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to delete task';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function reorderTasks(listId: string, taskIds: string[]) {
        error.value = null;
        try {
            await tasksApi.reorder({ listId, taskIds });

            // Update local order
            if (tasksByList.value[listId]) {
                const tasksMap = new Map(
                    tasksByList.value[listId]!.map((t) => [t.id, t])
                );
                tasksByList.value[listId] = taskIds
                    .map((id) => tasksMap.get(id))
                    .filter((t): t is Task => t !== undefined);
            }
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to reorder tasks';
            throw err;
        }
    }

    function setLocalTasks(listId: string, tasks: Task[]) {
        tasksByList.value[listId] = tasks;
    }

    function clearTasks(listId?: string) {
        if (listId) {
            delete tasksByList.value[listId];
        } else {
            tasksByList.value = {};
        }
    }

    return {
        // State
        tasksByList,
        loading,
        error,
        // Getters
        getTasksByListId,
        // Actions
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        reorderTasks,
        setLocalTasks,
        clearTasks,
    };
});
