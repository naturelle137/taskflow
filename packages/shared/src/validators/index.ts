import { z } from 'zod';

// ============================================================================
// Common Validators
// ============================================================================

export const uuidSchema = z.string().uuid();

export const sortModeSchema = z.enum(['custom', 'date', 'alphabetical']);

export const hexColorSchema = z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color (e.g., #6366f1)');

export const taskPrioritySchema = z.enum(['low', 'medium', 'high']);

// ============================================================================
// List Validators
// ============================================================================

export const createListSchema = z.object({
    name: z
        .string()
        .min(1, 'Name is required')
        .max(255, 'Name must be 255 characters or less')
        .trim(),
    color: hexColorSchema.optional().default('#6366f1'),
    sortMode: sortModeSchema.optional().default('custom'),
});

export const updateListSchema = z.object({
    name: z
        .string()
        .min(1, 'Name is required')
        .max(255, 'Name must be 255 characters or less')
        .trim()
        .optional(),
    color: hexColorSchema.optional(),
    sortMode: sortModeSchema.optional(),
});

export const listIdParamSchema = z.object({
    id: uuidSchema,
});

// ============================================================================
// Task Validators
// ============================================================================

export const createTaskSchema = z.object({
    listId: uuidSchema,
    title: z
        .string()
        .min(1, 'Title is required')
        .max(500, 'Title must be 500 characters or less')
        .trim(),
    description: z.string().max(10000).optional(),
    dueDate: z.coerce.date().optional(),
    priority: taskPrioritySchema.optional().default('medium'),
    completed: z.boolean().optional().default(false),
});

export const updateTaskSchema = z.object({
    title: z
        .string()
        .min(1, 'Title is required')
        .max(500, 'Title must be 500 characters or less')
        .trim()
        .optional(),
    description: z.string().max(10000).nullable().optional(),
    dueDate: z.coerce.date().nullable().optional(),
    priority: taskPrioritySchema.optional(),
    completed: z.boolean().optional(),
    listId: uuidSchema.optional(),
});

export const taskIdParamSchema = z.object({
    id: uuidSchema,
});

export const reorderTasksSchema = z.object({
    listId: uuidSchema,
    taskIds: z.array(uuidSchema).min(1, 'At least one task ID is required'),
});

export const moveTaskSchema = z.object({
    targetListId: uuidSchema,
});

// ============================================================================
// Query Validators
// ============================================================================

export const listTasksQuerySchema = z.object({
    completed: z
        .string()
        .transform((val) => val === 'true')
        .optional(),
    sort: sortModeSchema.optional(),
});

// ============================================================================
// CalDAV Validators (Phase 4)
// ============================================================================

export const caldavConfigSchema = z.object({
    serverUrl: z.string().url('Must be a valid URL'),
    username: z.string().min(1, 'Username is required'),
    password: z.string().min(1, 'Password is required'),
    calendarPath: z.string().optional(),
});

// ============================================================================
// Export Types from Schemas (with Zod prefix to avoid conflicts with interface types)
// ============================================================================

export type ZodCreateListInput = z.infer<typeof createListSchema>;
export type ZodUpdateListInput = z.infer<typeof updateListSchema>;
export type ZodCreateTaskInput = z.infer<typeof createTaskSchema>;
export type ZodUpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type ZodReorderTasksInput = z.infer<typeof reorderTasksSchema>;
export type ZodMoveTaskInput = z.infer<typeof moveTaskSchema>;
export type ZodCalDAVConfigInput = z.infer<typeof caldavConfigSchema>;

