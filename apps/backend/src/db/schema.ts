import {
    pgTable,
    uuid,
    varchar,
    text,
    boolean,
    integer,
    timestamp,
    pgEnum,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ============================================================================
// Enums
// ============================================================================

export const sortModeEnum = pgEnum('sort_mode', ['custom', 'date', 'alphabetical']);
export const taskPriorityEnum = pgEnum('task_priority', ['low', 'medium', 'high']);
export const syncStatusEnum = pgEnum('sync_status', ['pending', 'synced', 'conflict', 'error']);
export const entityTypeEnum = pgEnum('entity_type', ['list', 'task']);

// ============================================================================
// Tables
// ============================================================================

/**
 * Lists table - contains task lists
 */
export const lists = pgTable('lists', {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }).notNull(),
    color: varchar('color', { length: 7 }).default('#6366f1').notNull(),
    sortMode: sortModeEnum('sort_mode').default('custom').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Tasks table - contains individual tasks within lists
 */
export const tasks = pgTable('tasks', {
    id: uuid('id').primaryKey().defaultRandom(),
    listId: uuid('list_id')
        .references(() => lists.id, { onDelete: 'cascade' })
        .notNull(),
    title: varchar('title', { length: 500 }).notNull(),
    description: text('description'),
    completed: boolean('completed').default(false).notNull(),
    dueDate: timestamp('due_date', { withTimezone: true }),
    priority: taskPriorityEnum('priority').default('medium').notNull(),
    sortOrder: integer('sort_order').default(0).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Sync states table - tracks CalDAV synchronization state (Phase 4)
 */
export const syncStates = pgTable('sync_states', {
    id: uuid('id').primaryKey().defaultRandom(),
    entityId: uuid('entity_id').notNull(),
    entityType: entityTypeEnum('entity_type').notNull(),
    caldavEtag: varchar('caldav_etag', { length: 255 }),
    caldavHref: varchar('caldav_href', { length: 1000 }),
    lastSynced: timestamp('last_synced', { withTimezone: true }),
    status: syncStatusEnum('status').default('pending').notNull(),
});

// ============================================================================
// Relations
// ============================================================================

export const listsRelations = relations(lists, ({ many }) => ({
    tasks: many(tasks),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
    list: one(lists, {
        fields: [tasks.listId],
        references: [lists.id],
    }),
}));

// ============================================================================
// Type Exports
// ============================================================================

export type ListRecord = typeof lists.$inferSelect;
export type NewListRecord = typeof lists.$inferInsert;
export type TaskRecord = typeof tasks.$inferSelect;
export type NewTaskRecord = typeof tasks.$inferInsert;
export type SyncStateRecord = typeof syncStates.$inferSelect;
export type NewSyncStateRecord = typeof syncStates.$inferInsert;
