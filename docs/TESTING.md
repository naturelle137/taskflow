# TaskFlow Testing Strategy

This document describes the testing approach, tools, and quality gates for TaskFlow.

## Testing Philosophy

TaskFlow follows a **BDD (Behavior-Driven Development)** approach with a hybrid **EARS + Gherkin** requirements system for full traceability.

### Test Pyramid

```
        ╱╲
       ╱  ╲         E2E Tests (~10 scenarios)
      ╱────╲        Critical user flows
     ╱      ╲
    ╱────────╲      Integration Tests (~50 tests)
   ╱          ╲     API endpoints, DB operations
  ╱────────────╲
 ╱              ╲   Unit Tests (~200+ tests)
╱────────────────╲  Functions, components, services
```

## Test Types

### 1. Unit Tests (Vitest)

Fast, isolated tests for individual functions and components.

**Location:** `tests/unit/`

**Run:** `pnpm test:unit`

```typescript
// tests/unit/backend/services/task.service.test.ts
describe('TaskService', () => {
  describe('create', () => {
    it('should create a task with valid input', async () => {
      const input = { listId: 'list-1', title: 'Test task' };
      const result = await taskService.create(input);
      
      expect(result).toMatchObject({
        title: 'Test task',
        completed: false,
      });
    });

    it('should throw validation error for empty title', async () => {
      const input = { listId: 'list-1', title: '' };
      
      await expect(taskService.create(input)).rejects.toThrow(ValidationError);
    });
  });
});
```

### 2. Component Tests (Vue Test Utils + Vitest)

Tests for Vue components in isolation.

**Location:** `tests/unit/frontend/components/`

```typescript
// tests/unit/frontend/components/TaskItem.test.ts
describe('TaskItem', () => {
  it('renders task title', () => {
    const wrapper = mount(TaskItem, {
      props: { task: { id: '1', title: 'Test', completed: false } }
    });
    
    expect(wrapper.text()).toContain('Test');
  });

  it('emits complete event when checkbox clicked', async () => {
    const wrapper = mount(TaskItem, { ... });
    
    await wrapper.find('[data-testid="complete-checkbox"]').trigger('click');
    
    expect(wrapper.emitted('complete')).toBeTruthy();
  });
});
```

### 3. Integration Tests (Supertest + Vitest)

Tests for API endpoints with real database.

**Location:** `tests/integration/`

**Run:** `pnpm test:integration`

```typescript
// tests/integration/api/tasks.test.ts
describe('POST /api/tasks', () => {
  it('creates a task and returns 201', async () => {
    const list = await createTestList();
    
    const response = await request(app)
      .post('/api/tasks')
      .send({ listId: list.id, title: 'New task' })
      .expect(201);
    
    expect(response.body.data).toMatchObject({
      title: 'New task',
      listId: list.id,
    });
  });

  it('returns 400 for missing title', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .send({ listId: 'some-id' })
      .expect(400);
    
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});
```

### 4. BDD Tests (Cucumber.js)

Executable specifications linked to EARS requirements.

**Location:** `tests/features/`, `tests/steps/`

**Run:** `pnpm test:bdd`

```gherkin
# tests/features/task-management.feature
@TM @TM-001
Feature: Task Creation
  EARS Requirement: TM-001
  When the user submits a new task form with valid input,
  the system shall create a task with the provided title.

  Background:
    Given I have a list "Inbox"

  Scenario: Create task with title only
    When I create a task with title "Buy groceries"
    Then the task "Buy groceries" should exist in "Inbox"
    And the task should have today's creation date
    And the task should not be completed

  Scenario: Reject task without title
    When I try to create a task without a title
    Then I should see a validation error "Title is required"
    And no task should be created
```

```typescript
// tests/steps/task.steps.ts
import { Given, When, Then } from '@cucumber/cucumber';

Given('I have a list {string}', async function(listName: string) {
  this.list = await createList({ name: listName });
});

When('I create a task with title {string}', async function(title: string) {
  this.response = await this.api.post('/api/tasks', {
    listId: this.list.id,
    title,
  });
});

Then('the task {string} should exist in {string}', async function(title: string, listName: string) {
  const tasks = await this.api.get(`/api/lists/${this.list.id}/tasks`);
  expect(tasks.data.some(t => t.title === title)).toBe(true);
});
```

### 5. E2E Tests (Playwright)

Full browser tests for critical user flows.

**Location:** `tests/e2e/`

**Run:** `pnpm test:e2e`

```typescript
// tests/e2e/task.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Task Management', () => {
  test('user can create and complete a task', async ({ page }) => {
    await page.goto('/');
    
    // Create a task
    await page.click('[data-testid="add-task-button"]');
    await page.fill('[data-testid="task-title-input"]', 'Buy groceries');
    await page.click('[data-testid="save-task-button"]');
    
    // Verify task appears
    await expect(page.locator('text=Buy groceries')).toBeVisible();
    
    // Complete the task
    await page.click('[data-testid="task-checkbox-Buy groceries"]');
    
    // Verify completion
    await expect(page.locator('[data-testid="task-Buy groceries"]')).toHaveClass(/completed/);
  });
});
```

### 6. Mutation Testing (Stryker)

Validates test quality by introducing code mutations.

**Run:** `pnpm test:mutation`

```javascript
// stryker.conf.mjs
export default {
  mutator: 'typescript',
  packageManager: 'pnpm',
  testRunner: 'vitest',
  reporters: ['html', 'progress', 'json'],
  coverageAnalysis: 'perTestInGroup',
  thresholds: {
    high: 80,
    low: 70,
    break: 70,
  },
  mutate: [
    'apps/backend/src/**/*.ts',
    '!apps/backend/src/**/*.test.ts',
    '!apps/backend/src/db/migrations/**',
  ],
};
```

## Test Organization

```
tests/
├── features/                    # Gherkin BDD specs
│   ├── task-management.feature  # @TM-001, @TM-002, @TM-003
│   ├── list-management.feature  # @LM-001, @LM-002
│   ├── sorting.feature          # @SO-001, @SO-002, @SO-003
│   ├── ui.feature               # @UI-001, @UI-002
│   └── caldav-sync.feature      # @CD-001, @CD-002 (Phase 4)
├── steps/                       # Cucumber step definitions
│   ├── task.steps.ts
│   ├── list.steps.ts
│   ├── sorting.steps.ts
│   └── common.steps.ts
├── e2e/                         # Playwright E2E tests
│   ├── task.spec.ts
│   ├── list.spec.ts
│   └── sorting.spec.ts
├── integration/                 # API integration tests
│   ├── api/
│   │   ├── tasks.test.ts
│   │   └── lists.test.ts
│   └── db/
│       └── repositories.test.ts
├── unit/                        # Unit tests
│   ├── frontend/
│   │   ├── components/
│   │   ├── stores/
│   │   └── composables/
│   └── backend/
│       ├── services/
│       ├── controllers/
│       └── validators/
└── fixtures/                    # Test data
    ├── lists.ts
    └── tasks.ts
```

## Quality Gates

### Pre-Commit Gate

Runs automatically on `git commit` via Husky.

| Check | Tool | Threshold |
|-------|------|-----------|
| Linting | ESLint | No errors |
| Formatting | Prettier | All files formatted |
| Types | TypeScript | No errors |
| Unit Tests | Vitest | All passing |

### PR Gate

Runs on every Pull Request via GitHub Actions.

| Check | Tool | Threshold |
|-------|------|-----------|
| All Pre-Commit | - | Pass |
| Integration Tests | Vitest | All passing |
| Line Coverage | Vitest | ≥ 80% |
| Branch Coverage | Vitest | ≥ 75% |
| Mutation Score | Stryker | ≥ 70% |

### Release Gate

Runs on tag push for releases.

| Check | Tool | Threshold |
|-------|------|-----------|
| All PR Gates | - | Pass |
| E2E Tests | Playwright | All passing |
| BDD Tests | Cucumber | All passing |
| Build | Vite/TSC | Success |
| Security Scan | npm audit | No high/critical |

## Traceability

### Requirement → Test Mapping

Each EARS requirement has a unique ID that maps to Gherkin scenarios:

```gherkin
@TM-001  # Links to EARS requirement TM-001
Feature: Task Creation
  ...
```

### Generating Traceability Report

```bash
pnpm run test:trace
```

Generates `docs/traceability-report.html` with:
- EARS ID → Gherkin Feature → Test Results
- Coverage per requirement
- Pass/fail status

## Running Tests

```bash
# All tests
pnpm test

# Specific test types
pnpm test:unit           # Unit tests only
pnpm test:integration    # Integration tests only
pnpm test:e2e            # E2E tests only
pnpm test:bdd            # BDD/Cucumber tests

# With coverage
pnpm test:coverage       # Unit tests with coverage

# Mutation testing
pnpm test:mutation       # Full mutation analysis

# Watch mode (development)
pnpm test:unit --watch
```

## Test Data Management

### Fixtures

```typescript
// tests/fixtures/tasks.ts
export const validTask = {
  title: 'Test Task',
  description: 'A test task description',
  completed: false,
};

export const completedTask = {
  ...validTask,
  completed: true,
};
```

### Database Seeding

```typescript
// tests/helpers/seed.ts
export async function seedTestData() {
  const list = await db.insert(lists).values({ name: 'Test List' }).returning();
  const task = await db.insert(tasks).values({
    listId: list[0].id,
    title: 'Test Task',
  }).returning();
  
  return { list: list[0], task: task[0] };
}
```

### Cleanup

Integration tests use transactions that roll back after each test:

```typescript
beforeEach(async () => {
  await db.transaction(async (tx) => {
    testContext.tx = tx;
  });
});

afterEach(async () => {
  await testContext.tx.rollback();
});
```

## Continuous Integration

Tests run automatically in GitHub Actions:

| Workflow | Trigger | Tests Run |
|----------|---------|-----------|
| `pr.yml` | Pull Request | Lint, Unit, Integration, Mutation |
| `release.yml` | Tag Push | All + E2E |
| `nightly.yml` | Daily 2 AM UTC | Full Suite + Security |

## Best Practices

1. **Write tests first** (TDD) for new features
2. **One assertion per test** where practical
3. **Use descriptive test names** that explain the behavior
4. **Keep tests independent** - no shared state between tests
5. **Mock external dependencies** in unit tests
6. **Use real database** in integration tests
7. **Test edge cases** - empty inputs, boundaries, errors
8. **Keep E2E tests minimal** - focus on critical paths
