import { get, post, patch, del } from './client';
import type {
    List,
    ListWithTaskCount,
    CreateListInput,
    UpdateListInput,
    Task,
} from '@taskflow/shared';

/**
 * Lists API
 */
export const listsApi = {
    /**
     * Get all lists
     */
    async getAll(): Promise<ListWithTaskCount[]> {
        return get<ListWithTaskCount[]>('/lists');
    },

    /**
     * Get a list by ID
     */
    async getById(id: string): Promise<ListWithTaskCount> {
        return get<ListWithTaskCount>(`/lists/${id}`);
    },

    /**
     * Create a new list
     */
    async create(data: CreateListInput): Promise<List> {
        return post<List>('/lists', data);
    },

    /**
     * Update a list
     */
    async update(id: string, data: UpdateListInput): Promise<List> {
        return patch<List>(`/lists/${id}`, data);
    },

    /**
     * Delete a list
     */
    async delete(id: string): Promise<void> {
        return del(`/lists/${id}`);
    },

    /**
     * Get tasks in a list
     */
    async getTasks(
        id: string,
        params?: { sort?: 'custom' | 'date' | 'alphabetical'; completed?: boolean }
    ): Promise<Task[]> {
        return get<Task[]>(`/lists/${id}/tasks`, params);
    },
};
