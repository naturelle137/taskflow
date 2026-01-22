# TaskFlow API Reference

This document describes the REST API endpoints for TaskFlow.

## Base URL

- Development: `http://localhost:3000/api`
- Production: `https://your-domain.com/api`

## Authentication

Currently, TaskFlow is designed for personal use and does not require authentication.
Future versions may add optional authentication for multi-user deployments.

## Response Format

### Success Response

```json
{
  "data": { ... },
  "meta": {
    "timestamp": "2026-01-22T12:00:00.000Z"
  }
}
```

### Error Response

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": [
      {
        "field": "title",
        "message": "Title is required"
      }
    ]
  },
  "meta": {
    "timestamp": "2026-01-22T12:00:00.000Z"
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Lists

### List All Lists

```http
GET /api/lists
```

**Response:**

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Inbox",
      "color": "#6366f1",
      "sortMode": "custom",
      "taskCount": 5,
      "createdAt": "2026-01-22T12:00:00.000Z",
      "updatedAt": "2026-01-22T12:00:00.000Z"
    }
  ],
  "meta": { ... }
}
```

---

### Create a List

```http
POST /api/lists
```

**Request Body:**

```json
{
  "name": "Work Tasks",
  "color": "#10b981",
  "sortMode": "date"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | Yes | List name (1-255 chars) |
| `color` | string | No | Hex color (default: #6366f1) |
| `sortMode` | enum | No | `custom`, `date`, `alphabetical` (default: custom) |

**Response:** `201 Created`

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Work Tasks",
    "color": "#10b981",
    "sortMode": "date",
    "createdAt": "2026-01-22T12:00:00.000Z",
    "updatedAt": "2026-01-22T12:00:00.000Z"
  },
  "meta": { ... }
}
```

---

### Get a List

```http
GET /api/lists/:id
```

**Response:** `200 OK`

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Inbox",
    "color": "#6366f1",
    "sortMode": "custom",
    "taskCount": 5,
    "createdAt": "2026-01-22T12:00:00.000Z",
    "updatedAt": "2026-01-22T12:00:00.000Z"
  },
  "meta": { ... }
}
```

---

### Update a List

```http
PATCH /api/lists/:id
```

**Request Body:**

```json
{
  "name": "Updated Name",
  "color": "#ef4444",
  "sortMode": "alphabetical"
}
```

All fields are optional. Only provided fields will be updated.

**Response:** `200 OK`

---

### Delete a List

```http
DELETE /api/lists/:id
```

**Response:** `204 No Content`

> **Warning:** Deleting a list also deletes all tasks within it.

---

### Get Tasks in List

```http
GET /api/lists/:id/tasks
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `completed` | boolean | Filter by completion status |
| `sort` | string | Override list sort mode |

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "listId": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Review PR",
      "description": "Check the new feature branch",
      "completed": false,
      "dueDate": "2026-01-25T00:00:00.000Z",
      "sortOrder": 0,
      "createdAt": "2026-01-22T12:00:00.000Z",
      "updatedAt": "2026-01-22T12:00:00.000Z"
    }
  ],
  "meta": { ... }
}
```

---

## Tasks

### Create a Task

```http
POST /api/tasks
```

**Request Body:**

```json
{
  "listId": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "dueDate": "2026-01-25T00:00:00.000Z"
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `listId` | UUID | Yes | Parent list ID |
| `title` | string | Yes | Task title (1-500 chars) |
| `description` | string | No | Task description |
| `dueDate` | ISO 8601 | No | Due date |
| `completed` | boolean | No | Completion status (default: false) |

**Response:** `201 Created`

```json
{
  "data": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "listId": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Buy groceries",
    "description": "Milk, eggs, bread",
    "completed": false,
    "dueDate": "2026-01-25T00:00:00.000Z",
    "sortOrder": 0,
    "createdAt": "2026-01-22T12:00:00.000Z",
    "updatedAt": "2026-01-22T12:00:00.000Z"
  },
  "meta": { ... }
}
```

---

### Get a Task

```http
GET /api/tasks/:id
```

**Response:** `200 OK`

---

### Update a Task

```http
PATCH /api/tasks/:id
```

**Request Body:**

```json
{
  "title": "Buy groceries (updated)",
  "completed": true
}
```

All fields are optional.

**Response:** `200 OK`

---

### Delete a Task

```http
DELETE /api/tasks/:id
```

**Response:** `204 No Content`

---

### Reorder Tasks

```http
POST /api/tasks/reorder
```

**Request Body:**

```json
{
  "listId": "550e8400-e29b-41d4-a716-446655440000",
  "taskIds": [
    "660e8400-e29b-41d4-a716-446655440003",
    "660e8400-e29b-41d4-a716-446655440001",
    "660e8400-e29b-41d4-a716-446655440002"
  ]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `listId` | UUID | Yes | List containing the tasks |
| `taskIds` | UUID[] | Yes | Task IDs in desired order |

**Response:** `200 OK`

```json
{
  "data": {
    "success": true,
    "reorderedCount": 3
  },
  "meta": { ... }
}
```

---

### Move Task to Another List

```http
POST /api/tasks/:id/move
```

**Request Body:**

```json
{
  "targetListId": "550e8400-e29b-41d4-a716-446655440001"
}
```

**Response:** `200 OK`

---

## Health Check

### Health Endpoint

```http
GET /api/health
```

**Response:** `200 OK`

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2026-01-22T12:00:00.000Z",
  "checks": {
    "database": "ok",
    "caldav": "ok"
  }
}
```

---

## CalDAV Sync (Phase 4)

### Configure CalDAV

```http
POST /api/caldav/config
```

**Request Body:**

```json
{
  "serverUrl": "https://nextcloud.example.com/remote.php/dav",
  "username": "user",
  "password": "app-password"
}
```

**Response:** `200 OK`

---

### Trigger Sync

```http
POST /api/caldav/sync
```

**Response:** `202 Accepted`

```json
{
  "data": {
    "syncId": "sync-123",
    "status": "started"
  }
}
```

---

### Get Sync Status

```http
GET /api/caldav/sync/:syncId
```

**Response:** `200 OK`

```json
{
  "data": {
    "syncId": "sync-123",
    "status": "completed",
    "created": 5,
    "updated": 2,
    "deleted": 1,
    "conflicts": 0,
    "completedAt": "2026-01-22T12:05:00.000Z"
  }
}
```

---

## Rate Limiting

API requests are rate limited to prevent abuse:

| Endpoint | Limit |
|----------|-------|
| All endpoints | 100 requests/minute |
| CalDAV sync | 10 requests/minute |

When rate limited, the API returns `429 Too Many Requests` with a `Retry-After` header.

---

## Examples

### cURL Examples

**Create a list:**
```bash
curl -X POST http://localhost:3000/api/lists \
  -H "Content-Type: application/json" \
  -d '{"name": "Shopping", "color": "#10b981"}'
```

**Create a task:**
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"listId": "LIST_ID", "title": "Buy milk"}'
```

**Complete a task:**
```bash
curl -X PATCH http://localhost:3000/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -d '{"completed": true}'
```

### JavaScript/TypeScript

```typescript
// Using fetch
const response = await fetch('http://localhost:3000/api/lists', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'My List' }),
});
const { data } = await response.json();
console.log(data.id);
```
