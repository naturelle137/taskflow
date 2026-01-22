# TaskFlow Architecture

This document describes the technical architecture of TaskFlow.

## Overview

TaskFlow is a browser-based task management application built with a modern TypeScript stack, featuring a Vue 3 frontend and Express.js backend with PostgreSQL storage.

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Browser                            │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Vue 3 SPA                             │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │    │
│  │  │  Views   │ │Components│ │  Stores  │ │API Client│   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │    │
│  └─────────────────────────────────────────────────────────┘    │
└───────────────────────────────┬─────────────────────────────────┘
                                │ HTTP/REST
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Backend Container                           │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Express API                           │    │
│  │  ┌──────────┐ ┌───────────┐ ┌──────────┐ ┌──────────┐  │    │
│  │  │  Routes  │ │Controllers│ │ Services │ │   Repos  │  │    │
│  │  └──────────┘ └───────────┘ └──────────┘ └──────────┘  │    │
│  └─────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Sync Engine                           │    │
│  │  ┌──────────────┐ ┌───────────────┐ ┌────────────────┐ │    │
│  │  │ CalDAV Client│ │Conflict Resolvr│ │  Queue Manager │ │    │
│  │  └──────────────┘ └───────────────┘ └────────────────┘ │    │
│  └─────────────────────────────────────────────────────────┘    │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                ┌───────────────┴───────────────┐
                ▼                               ▼
┌───────────────────────────┐   ┌───────────────────────────┐
│       PostgreSQL          │   │      CalDAV Server        │
│  ┌─────────┐ ┌─────────┐ │   │   (Nextcloud, Baikal)     │
│  │  Lists  │ │  Tasks  │ │   │                           │
│  └─────────┘ └─────────┘ │   │                           │
│  ┌─────────────────────┐ │   │                           │
│  │     Sync State      │ │   │                           │
│  └─────────────────────┘ │   │                           │
└───────────────────────────┘   └───────────────────────────┘
```

## Frontend Architecture

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| Framework | Vue 3 | Reactive UI |
| Language | TypeScript | Type safety |
| State | Pinia | State management |
| Routing | Vue Router | SPA navigation |
| Styling | Tailwind CSS | Utility-first CSS |
| HTTP | Axios | API communication |
| DnD | Vue Draggable Plus | Drag and drop |

### Directory Structure

```
apps/frontend/src/
├── api/                    # API client layer
│   ├── client.ts          # Axios instance
│   ├── lists.ts           # List API calls
│   └── tasks.ts           # Task API calls
├── components/             # Reusable components
│   ├── common/            # Generic components
│   ├── lists/             # List-related components
│   └── tasks/             # Task-related components
├── composables/            # Composition functions
│   ├── useList.ts
│   ├── useTask.ts
│   └── useDragDrop.ts
├── stores/                 # Pinia stores
│   ├── lists.ts
│   ├── tasks.ts
│   └── ui.ts
├── views/                  # Page components
│   ├── HomeView.vue
│   ├── ListView.vue
│   └── SettingsView.vue
├── router/                 # Vue Router config
├── types/                  # TypeScript types
├── App.vue
└── main.ts
```

### State Management

```typescript
// stores/tasks.ts
export const useTaskStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  async function fetchTasks(listId: string) { ... }
  async function createTask(input: TaskInput) { ... }
  async function updateTask(id: string, input: Partial<TaskInput>) { ... }
  async function deleteTask(id: string) { ... }
  async function reorderTasks(listId: string, taskIds: string[]) { ... }

  return { tasks, loading, error, fetchTasks, createTask, ... };
});
```

## Backend Architecture

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| Runtime | Node.js 20 | Server runtime |
| Framework | Express | HTTP framework |
| Language | TypeScript | Type safety |
| ORM | Drizzle | Database access |
| Validation | Zod | Input validation |
| Logging | Pino | Structured logging |

### Directory Structure

```
apps/backend/src/
├── routes/                 # Express routes
│   ├── index.ts           # Route registration
│   ├── lists.ts           # /api/lists routes
│   └── tasks.ts           # /api/tasks routes
├── controllers/            # Request handlers
│   ├── lists.controller.ts
│   └── tasks.controller.ts
├── services/               # Business logic
│   ├── lists.service.ts
│   ├── tasks.service.ts
│   └── sort.service.ts
├── repositories/           # Data access
│   ├── lists.repository.ts
│   └── tasks.repository.ts
├── db/                     # Database layer
│   ├── schema.ts          # Drizzle schema
│   ├── migrations/        # SQL migrations
│   └── index.ts           # DB connection
├── middleware/             # Express middleware
│   ├── error.ts
│   ├── validate.ts
│   └── logging.ts
├── validators/             # Zod schemas
│   ├── lists.ts
│   └── tasks.ts
├── types/                  # TypeScript types
├── config.ts              # Configuration
└── index.ts               # Entry point
```

### Request Flow

```
HTTP Request
    │
    ▼
┌──────────────┐
│   Middleware │  (logging, cors, body parsing)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│    Router    │  (route matching)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Validation  │  (Zod schema validation)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Controller  │  (request handling)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Service    │  (business logic)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Repository  │  (data access)
└──────┬───────┘
       │
       ▼
┌──────────────┐
│   Database   │  (PostgreSQL)
└──────────────┘
```

## Database Schema

### Entity Relationship Diagram

```
┌─────────────────────┐       ┌─────────────────────┐
│       lists         │       │       tasks         │
├─────────────────────┤       ├─────────────────────┤
│ id (UUID) PK        │───┐   │ id (UUID) PK        │
│ name (VARCHAR)      │   │   │ list_id (UUID) FK   │◄──┘
│ color (VARCHAR)     │   │   │ title (VARCHAR)     │
│ sort_mode (ENUM)    │   │   │ description (TEXT)  │
│ created_at (TS)     │   └──►│ completed (BOOLEAN) │
│ updated_at (TS)     │       │ due_date (TS)       │
└─────────────────────┘       │ sort_order (INT)    │
                              │ created_at (TS)     │
                              │ updated_at (TS)     │
                              └─────────────────────┘

┌─────────────────────┐
│    sync_states      │
├─────────────────────┤
│ id (UUID) PK        │
│ entity_id (UUID)    │
│ entity_type (ENUM)  │
│ caldav_etag (VARCHAR)│
│ caldav_href (VARCHAR)│
│ last_synced (TS)    │
│ status (ENUM)       │
└─────────────────────┘
```

### Drizzle Schema

```typescript
// db/schema.ts
export const lists = pgTable('lists', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  color: varchar('color', { length: 7 }).default('#6366f1'),
  sortMode: sortModeEnum('sort_mode').default('custom'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  listId: uuid('list_id').references(() => lists.id, { onDelete: 'cascade' }).notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  description: text('description'),
  completed: boolean('completed').default(false).notNull(),
  dueDate: timestamp('due_date'),
  sortOrder: integer('sort_order').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
```

## API Design

### RESTful Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/lists | List all lists |
| POST | /api/lists | Create a list |
| GET | /api/lists/:id | Get a list |
| PATCH | /api/lists/:id | Update a list |
| DELETE | /api/lists/:id | Delete a list |
| GET | /api/lists/:id/tasks | Get tasks in list |
| POST | /api/tasks | Create a task |
| GET | /api/tasks/:id | Get a task |
| PATCH | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |
| POST | /api/tasks/reorder | Reorder tasks |

### Response Format

```typescript
// Success response
{
  "data": { ... },
  "meta": {
    "timestamp": "2026-01-22T12:00:00Z"
  }
}

// Error response
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title is required",
    "details": [...]
  },
  "meta": {
    "timestamp": "2026-01-22T12:00:00Z"
  }
}
```

## CalDAV Integration (Phase 4)

### Sync Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Sync Engine                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────┐ │
│  │  CalDAV Client  │  │ Change Detector │  │   Mapper    │ │
│  │  (tsdav)        │  │                 │  │ Task↔VTODO  │ │
│  └────────┬────────┘  └────────┬────────┘  └──────┬──────┘ │
│           │                    │                   │        │
│           └────────────────────┴───────────────────┘        │
│                               │                              │
│                    ┌──────────┴──────────┐                  │
│                    │  Conflict Resolver  │                  │
│                    │  (Last-Write-Wins)  │                  │
│                    └─────────────────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

### VTODO Mapping

| Task Field | VTODO Property |
|------------|----------------|
| id | UID |
| title | SUMMARY |
| description | DESCRIPTION |
| completed | STATUS (COMPLETED/NEEDS-ACTION) |
| dueDate | DUE |
| createdAt | CREATED |
| updatedAt | LAST-MODIFIED |

## Security Considerations

- CORS configuration for frontend origin
- Input validation on all endpoints
- SQL injection prevention via parameterized queries (Drizzle)
- Rate limiting on API endpoints
- Secure CalDAV credential storage (encrypted)

## Performance Considerations

- Database indexes on frequently queried columns
- Connection pooling for PostgreSQL
- Frontend bundle splitting
- API response caching where appropriate
- Lazy loading of list tasks
