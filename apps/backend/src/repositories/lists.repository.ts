import { eq, sql, asc, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { lists, tasks, type ListRecord, type NewListRecord } from '../db/schema.js';
import type { SortMode } from '@taskflow/shared';

export interface ListWithTaskCount extends ListRecord {
    taskCount: number;
}

/**
 * Repository for list data access operations
 */
export const listsRepository = {
    /**
     * Find all lists with task counts
     */
    async findAll(): Promise<ListWithTaskCount[]> {
        const result = await db
            .select({
                id: lists.id,
                name: lists.name,
                color: lists.color,
                sortMode: lists.sortMode,
                createdAt: lists.createdAt,
                updatedAt: lists.updatedAt,
                taskCount: sql<number>`count(${tasks.id})::int`,
            })
            .from(lists)
            .leftJoin(tasks, eq(lists.id, tasks.listId))
            .groupBy(lists.id)
            .orderBy(asc(lists.createdAt));

        return result;
    },

    /**
     * Find a list by ID
     */
    async findById(id: string): Promise<ListRecord | undefined> {
        const result = await db.select().from(lists).where(eq(lists.id, id)).limit(1);
        return result[0];
    },

    /**
     * Find a list by ID with task count
     */
    async findByIdWithTaskCount(id: string): Promise<ListWithTaskCount | undefined> {
        const result = await db
            .select({
                id: lists.id,
                name: lists.name,
                color: lists.color,
                sortMode: lists.sortMode,
                createdAt: lists.createdAt,
                updatedAt: lists.updatedAt,
                taskCount: sql<number>`count(${tasks.id})::int`,
            })
            .from(lists)
            .leftJoin(tasks, eq(lists.id, tasks.listId))
            .where(eq(lists.id, id))
            .groupBy(lists.id)
            .limit(1);

        return result[0];
    },

    /**
     * Create a new list
     */
    async create(data: NewListRecord): Promise<ListRecord> {
        const result = await db.insert(lists).values(data).returning();
        return result[0]!;
    },

    /**
     * Update a list
     */
    async update(id: string, data: Partial<NewListRecord>): Promise<ListRecord | undefined> {
        const result = await db
            .update(lists)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(lists.id, id))
            .returning();
        return result[0];
    },

    /**
     * Delete a list (cascades to tasks)
     */
    async delete(id: string): Promise<boolean> {
        const result = await db.delete(lists).where(eq(lists.id, id)).returning({ id: lists.id });
        return result.length > 0;
    },

    /**
     * Check if a list exists
     */
    async exists(id: string): Promise<boolean> {
        const result = await db
            .select({ id: lists.id })
            .from(lists)
            .where(eq(lists.id, id))
            .limit(1);
        return result.length > 0;
    },
};

export type ListsRepository = typeof listsRepository;
