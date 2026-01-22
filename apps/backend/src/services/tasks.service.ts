import type {
    CreateTaskInput,
    UpdateTaskInput,
    ReorderTasksInput,
    MoveTaskInput,
    SortMode,
} from '@taskflow/shared';
import { tasksRepository, listsRepository } from '../repositories/index.js';
import type { TaskRecord } from '../db/schema.js';
import { AppError } from '../middleware/error.js';

/**
 * Service for task business logic
 */
export const tasksService = {
    /**
     * Get tasks for a list
     */
    async getByListId(
        listId: string,
        options?: { sortMode?: SortMode; completed?: boolean }
    ): Promise<TaskRecord[]> {
        // Verify list exists
        const listExists = await listsRepository.exists(listId);
        if (!listExists) {
            throw new AppError('NOT_FOUND', `List with ID ${listId} not found`, 404);
        }

        // If no sort mode provided, get the list's default sort mode
        let sortMode = options?.sortMode;
        if (!sortMode) {
            const list = await listsRepository.findById(listId);
            sortMode = list?.sortMode as SortMode;
        }

        return tasksRepository.findByListId(listId, { ...options, sortMode });
    },

    /**
     * Get a task by ID
     */
    async getById(id: string): Promise<TaskRecord> {
        const task = await tasksRepository.findById(id);
        if (!task) {
            throw new AppError('NOT_FOUND', `Task with ID ${id} not found`, 404);
        }
        return task;
    },

    /**
     * Create a new task
     */
    async create(input: CreateTaskInput): Promise<TaskRecord> {
        // Verify list exists
        const listExists = await listsRepository.exists(input.listId);
        if (!listExists) {
            throw new AppError('NOT_FOUND', `List with ID ${input.listId} not found`, 404);
        }

        return tasksRepository.create({
            listId: input.listId,
            title: input.title,
            description: input.description ?? null,
            dueDate: input.dueDate ? new Date(input.dueDate) : null,
            priority: input.priority ?? 'medium',
            completed: input.completed ?? false,
        });
    },

    /**
     * Update a task
     */
    async update(id: string, input: UpdateTaskInput): Promise<TaskRecord> {
        const existing = await tasksRepository.findById(id);
        if (!existing) {
            throw new AppError('NOT_FOUND', `Task with ID ${id} not found`, 404);
        }

        // If moving to a different list, verify it exists
        if (input.listId && input.listId !== existing.listId) {
            const listExists = await listsRepository.exists(input.listId);
            if (!listExists) {
                throw new AppError('NOT_FOUND', `List with ID ${input.listId} not found`, 404);
            }
        }

        const updateData: Partial<TaskRecord> = {};
        if (input.title !== undefined) updateData.title = input.title;
        if (input.description !== undefined) updateData.description = input.description;
        if (input.completed !== undefined) updateData.completed = input.completed;
        if (input.listId !== undefined) updateData.listId = input.listId;
        if (input.priority !== undefined) updateData.priority = input.priority;
        if (input.dueDate !== undefined) {
            updateData.dueDate = input.dueDate ? new Date(input.dueDate) : null;
        }

        const updated = await tasksRepository.update(id, updateData);
        return updated!;
    },

    /**
     * Delete a task
     */
    async delete(id: string): Promise<void> {
        const exists = await tasksRepository.exists(id);
        if (!exists) {
            throw new AppError('NOT_FOUND', `Task with ID ${id} not found`, 404);
        }

        await tasksRepository.delete(id);
    },

    /**
     * Reorder tasks within a list
     */
    async reorder(input: ReorderTasksInput): Promise<{ success: boolean; reorderedCount: number }> {
        // Verify list exists
        const listExists = await listsRepository.exists(input.listId);
        if (!listExists) {
            throw new AppError('NOT_FOUND', `List with ID ${input.listId} not found`, 404);
        }

        // Verify all tasks exist and belong to the list
        for (const taskId of input.taskIds) {
            const task = await tasksRepository.findById(taskId);
            if (!task) {
                throw new AppError('NOT_FOUND', `Task with ID ${taskId} not found`, 404);
            }
            if (task.listId !== input.listId) {
                throw new AppError(
                    'VALIDATION_ERROR',
                    `Task ${taskId} does not belong to list ${input.listId}`,
                    400
                );
            }
        }

        await tasksRepository.reorder(input.listId, input.taskIds);
        return { success: true, reorderedCount: input.taskIds.length };
    },

    /**
     * Move a task to a different list
     */
    async move(id: string, input: MoveTaskInput): Promise<TaskRecord> {
        const task = await tasksRepository.findById(id);
        if (!task) {
            throw new AppError('NOT_FOUND', `Task with ID ${id} not found`, 404);
        }

        const targetListExists = await listsRepository.exists(input.targetListId);
        if (!targetListExists) {
            throw new AppError('NOT_FOUND', `List with ID ${input.targetListId} not found`, 404);
        }

        const moved = await tasksRepository.move(id, input.targetListId);
        return moved!;
    },
};

export type TasksService = typeof tasksService;
