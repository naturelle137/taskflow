import { eq, asc, desc, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { tasks, lists, type TaskRecord, type NewTaskRecord } from '../db/schema.js';
import type { SortMode } from '@taskflow/shared';

/**
 * Repository for task data access operations
 */
export const tasksRepository = {
    /**
     * Find all tasks for a list with optional sorting
     */
    async findByListId(
        listId: string,
        options?: { sortMode?: SortMode; completed?: boolean }
    ): Promise<TaskRecord[]> {
        let query = db.select().from(tasks).where(eq(tasks.listId, listId)).$dynamic();

        // Apply completed filter if specified
        if (options?.completed !== undefined) {
            query = query.where(eq(tasks.completed, options.completed));
        }

        // Apply sorting
        const sortMode = options?.sortMode || 'custom';
        switch (sortMode) {
            case 'date':
                query = query.orderBy(desc(tasks.createdAt));
                break;
            case 'alphabetical':
                query = query.orderBy(asc(tasks.title));
                break;
            case 'custom':
            default:
                query = query.orderBy(asc(tasks.sortOrder), asc(tasks.createdAt));
                break;
        }

        return query;
    },

    /**
     * Find a task by ID
     */
    async findById(id: string): Promise<TaskRecord | undefined> {
        const result = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
        return result[0];
    },

    /**
     * Create a new task
     */
    async create(data: NewTaskRecord): Promise<TaskRecord> {
        // Get the max sort order for the list
        const maxOrder = await db
            .select({ max: sql<number>`coalesce(max(${tasks.sortOrder}), -1)` })
            .from(tasks)
            .where(eq(tasks.listId, data.listId));

        const sortOrder = (maxOrder[0]?.max ?? -1) + 1;

        const result = await db
            .insert(tasks)
            .values({ ...data, sortOrder })
            .returning();
        return result[0]!;
    },

    /**
     * Update a task
     */
    async update(id: string, data: Partial<NewTaskRecord>): Promise<TaskRecord | undefined> {
        const result = await db
            .update(tasks)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(tasks.id, id))
            .returning();
        return result[0];
    },

    /**
     * Delete a task
     */
    async delete(id: string): Promise<boolean> {
        const result = await db.delete(tasks).where(eq(tasks.id, id)).returning({ id: tasks.id });
        return result.length > 0;
    },

    /**
     * Reorder tasks within a list
     */
    async reorder(listId: string, taskIds: string[]): Promise<void> {
        // Update sort order for each task
        await db.transaction(async (tx) => {
            for (let i = 0; i < taskIds.length; i++) {
                await tx
                    .update(tasks)
                    .set({ sortOrder: i, updatedAt: new Date() })
                    .where(eq(tasks.id, taskIds[i]!));
            }
        });
    },

    /**
     * Move a task to a different list
     */
    async move(id: string, targetListId: string): Promise<TaskRecord | undefined> {
        // Get the max sort order for the target list
        const maxOrder = await db
            .select({ max: sql<number>`coalesce(max(${tasks.sortOrder}), -1)` })
            .from(tasks)
            .where(eq(tasks.listId, targetListId));

        const sortOrder = (maxOrder[0]?.max ?? -1) + 1;

        const result = await db
            .update(tasks)
            .set({ listId: targetListId, sortOrder, updatedAt: new Date() })
            .where(eq(tasks.id, id))
            .returning();

        return result[0];
    },

    /**
     * Check if a task exists
     */
    async exists(id: string): Promise<boolean> {
        const result = await db
            .select({ id: tasks.id })
            .from(tasks)
            .where(eq(tasks.id, id))
            .limit(1);
        return result.length > 0;
    },

    /**
     * Count tasks in a list
     */
    async countByListId(listId: string): Promise<number> {
        const result = await db
            .select({ count: sql<number>`count(*)::int` })
            .from(tasks)
            .where(eq(tasks.listId, listId));
        return result[0]?.count ?? 0;
    },
};

export type TasksRepository = typeof tasksRepository;
