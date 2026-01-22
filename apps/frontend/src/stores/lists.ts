import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { ListWithTaskCount, CreateListInput, UpdateListInput } from '@taskflow/shared';
import { listsApi } from '@/api';

export const useListsStore = defineStore('lists', () => {
    // State
    const lists = ref<ListWithTaskCount[]>([]);
    const loading = ref(false);
    const error = ref<string | null>(null);
    const currentListId = ref<string | null>(null);

    // Getters
    const currentList = computed(() =>
        lists.value.find((list) => list.id === currentListId.value)
    );

    const sortedLists = computed(() =>
        [...lists.value].sort(
            (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        )
    );

    // Actions
    async function fetchLists() {
        loading.value = true;
        error.value = null;
        try {
            lists.value = await listsApi.getAll();
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to fetch lists';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function fetchList(id: string) {
        loading.value = true;
        error.value = null;
        try {
            const list = await listsApi.getById(id);
            const index = lists.value.findIndex((l) => l.id === id);
            if (index >= 0) {
                lists.value[index] = list;
            } else {
                lists.value.push(list);
            }
            return list;
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to fetch list';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function createList(input: CreateListInput) {
        loading.value = true;
        error.value = null;
        try {
            const list = await listsApi.create(input);
            lists.value.push({ ...list, taskCount: 0 });
            return list;
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to create list';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function updateList(id: string, input: UpdateListInput) {
        loading.value = true;
        error.value = null;
        try {
            const updated = await listsApi.update(id, input);
            const index = lists.value.findIndex((l) => l.id === id);
            if (index >= 0) {
                lists.value[index] = { ...lists.value[index]!, ...updated };
            }
            return updated;
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to update list';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    async function deleteList(id: string) {
        loading.value = true;
        error.value = null;
        try {
            await listsApi.delete(id);
            lists.value = lists.value.filter((l) => l.id !== id);
            if (currentListId.value === id) {
                currentListId.value = null;
            }
        } catch (err) {
            error.value = err instanceof Error ? err.message : 'Failed to delete list';
            throw err;
        } finally {
            loading.value = false;
        }
    }

    function setCurrentList(id: string | null) {
        currentListId.value = id;
    }

    function updateTaskCount(listId: string, delta: number) {
        const list = lists.value.find((l) => l.id === listId);
        if (list) {
            list.taskCount += delta;
        }
    }

    return {
        // State
        lists,
        loading,
        error,
        currentListId,
        // Getters
        currentList,
        sortedLists,
        // Actions
        fetchLists,
        fetchList,
        createList,
        updateList,
        deleteList,
        setCurrentList,
        updateTaskCount,
    };
});
