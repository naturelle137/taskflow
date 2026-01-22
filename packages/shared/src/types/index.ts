/**
 * Shared types for TaskFlow
 */

// ============================================================================
// Enums
// ============================================================================

export type SortMode = 'custom' | 'date' | 'alphabetical';

export type TaskPriority = 'low' | 'medium' | 'high';

export type SyncStatus = 'pending' | 'synced' | 'conflict' | 'error';

// ============================================================================
// List Types
// ============================================================================

export interface List {
    id: string;
    name: string;
    color: string;
    sortMode: SortMode;
    createdAt: Date;
    updatedAt: Date;
}

export interface ListWithTaskCount extends List {
    taskCount: number;
}

export interface CreateListInput {
    name: string;
    color?: string;
    sortMode?: SortMode;
}

export interface UpdateListInput {
    name?: string;
    color?: string;
    sortMode?: SortMode;
}

// ============================================================================
// Task Types
// ============================================================================

export interface Task {
    id: string;
    listId: string;
    title: string;
    description: string | null;
    completed: boolean;
    dueDate: Date | null;
    priority: TaskPriority;
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
}

export interface CreateTaskInput {
    listId: string;
    title: string;
    description?: string;
    dueDate?: Date | string;
    priority?: TaskPriority;
    completed?: boolean;
}

export interface UpdateTaskInput {
    title?: string;
    description?: string | null;
    dueDate?: Date | string | null;
    priority?: TaskPriority;
    completed?: boolean;
    listId?: string;
}

export interface ReorderTasksInput {
    listId: string;
    taskIds: string[];
}

export interface MoveTaskInput {
    targetListId: string;
}

// ============================================================================
// Sync Types (Phase 4)
// ============================================================================

export interface SyncState {
    id: string;
    entityId: string;
    entityType: 'list' | 'task';
    caldavEtag: string | null;
    caldavHref: string | null;
    lastSynced: Date | null;
    status: SyncStatus;
}

export interface CalDAVConfig {
    serverUrl: string;
    username: string;
    password: string;
    calendarPath?: string;
}

export interface SyncResult {
    syncId: string;
    status: 'started' | 'completed' | 'failed';
    created: number;
    updated: number;
    deleted: number;
    conflicts: number;
    startedAt: Date;
    completedAt?: Date;
    error?: string;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T> {
    data: T;
    meta: {
        timestamp: string;
    };
}

export interface ApiErrorResponse {
    error: {
        code: string;
        message: string;
        details?: Array<{
            field?: string;
            message: string;
        }>;
    };
    meta: {
        timestamp: string;
    };
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        timestamp: string;
        total: number;
        page: number;
        pageSize: number;
        hasMore: boolean;
    };
}

// ============================================================================
// Utility Types
// ============================================================================

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

export type WithTimestamps<T> = T & {
    createdAt: Date;
    updatedAt: Date;
};
