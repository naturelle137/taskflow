import type { CreateListInput, UpdateListInput } from '@taskflow/shared';
import { listsRepository, type ListWithTaskCount } from '../repositories/index.js';
import type { ListRecord } from '../db/schema.js';
import { AppError } from '../middleware/error.js';

/**
 * Service for list business logic
 */
export const listsService = {
    /**
     * Get all lists with task counts
     */
    async getAll(): Promise<ListWithTaskCount[]> {
        return listsRepository.findAll();
    },

    /**
     * Get a list by ID
     */
    async getById(id: string): Promise<ListWithTaskCount> {
        const list = await listsRepository.findByIdWithTaskCount(id);
        if (!list) {
            throw new AppError('NOT_FOUND', `List with ID ${id} not found`, 404);
        }
        return list;
    },

    /**
     * Create a new list
     */
    async create(input: CreateListInput): Promise<ListRecord> {
        return listsRepository.create({
            name: input.name,
            color: input.color,
            sortMode: input.sortMode,
        });
    },

    /**
     * Update a list
     */
    async update(id: string, input: UpdateListInput): Promise<ListRecord> {
        const existing = await listsRepository.findById(id);
        if (!existing) {
            throw new AppError('NOT_FOUND', `List with ID ${id} not found`, 404);
        }

        const updated = await listsRepository.update(id, {
            name: input.name,
            color: input.color,
            sortMode: input.sortMode,
        });

        return updated!;
    },

    /**
     * Delete a list
     */
    async delete(id: string): Promise<void> {
        const exists = await listsRepository.exists(id);
        if (!exists) {
            throw new AppError('NOT_FOUND', `List with ID ${id} not found`, 404);
        }

        await listsRepository.delete(id);
    },
};

export type ListsService = typeof listsService;
