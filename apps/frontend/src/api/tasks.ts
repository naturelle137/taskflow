import { get, post, patch, del } from './client';
import type {
    Task,
    CreateTaskInput,
    UpdateTaskInput,
    ReorderTasksInput,
    MoveTaskInput,
} from '@taskflow/shared';

/**
 * Tasks API
 */
export const tasksApi = {
    /**
     * Get a task by ID
     */
    async getById(id: string): Promise<Task> {
        return get<Task>(`/tasks/${id}`);
    },

    /**
     * Create a new task
     */
    async create(data: CreateTaskInput): Promise<Task> {
        return post<Task>('/tasks', data);
    },

    /**
     * Update a task
     */
    async update(id: string, data: UpdateTaskInput): Promise<Task> {
        return patch<Task>(`/tasks/${id}`, data);
    },

    /**
     * Delete a task
     */
    async delete(id: string): Promise<void> {
        return del(`/tasks/${id}`);
    },

    /**
     * Reorder tasks
     */
    async reorder(data: ReorderTasksInput): Promise<{ success: boolean; reorderedCount: number }> {
        return post<{ success: boolean; reorderedCount: number }>('/tasks/reorder', data);
    },

    /**
     * Move a task to another list
     */
    async move(id: string, data: MoveTaskInput): Promise<Task> {
        return post<Task>(`/tasks/${id}/move`, data);
    },
};
