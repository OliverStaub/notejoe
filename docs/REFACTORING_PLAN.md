# 🏗️ Architecture Refactoring Plan

## Overview
Migrating from direct database access in hooks to a clean 3-layer architecture with proper separation of concerns and comprehensive testing.

## Current Problems
- ❌ UI components/hooks directly access Appwrite database
- ❌ Business logic scattered across components and hooks
- ❌ No testing infrastructure
- ❌ Difficult to mock for unit tests
- ❌ Hard to maintain and extend

## Target Architecture

```
┌─────────────────────────────────────────────────────────┐
│  Presentation Layer (UI)                                │
│  • React Components (TaskList, TaskItem, etc.)          │
│  • Hooks (useTaskOperations, useCollections)            │
│  • Responsibility: UI state, user interactions          │
└────────────────────┬────────────────────────────────────┘
                     │ calls
┌────────────────────▼────────────────────────────────────┐
│  Business Logic Layer (Services)                        │
│  • TaskService, CollectionService, TaskCollectionService│
│  • Responsibility: Business rules, validation,          │
│    orchestration, complex operations                    │
│  • HEAVILY TESTED with unit tests + mocks               │
└────────────────────┬────────────────────────────────────┘
                     │ uses
┌────────────────────▼────────────────────────────────────┐
│  Data Access Layer (Repositories)                       │
│  • TaskRepository, CollectionRepository, etc.           │
│  • Responsibility: ONLY database operations (CRUD)      │
│  • INTEGRATION TESTED with real Appwrite SDK            │
└─────────────────────────────────────────────────────────┘
```

## New Directory Structure

```
src/
├── lib/
│   ├── repositories/                    # Data Access Layer
│   │   ├── interfaces/                  # Repository interfaces
│   │   │   ├── ITaskRepository.ts
│   │   │   ├── ICollectionRepository.ts
│   │   │   └── ITaskCollectionRepository.ts
│   │   ├── TaskRepository.ts            # Appwrite implementation
│   │   ├── CollectionRepository.ts
│   │   └── TaskCollectionRepository.ts
│   │
│   ├── services/                        # Business Logic Layer
│   │   ├── TaskService.ts               # Task business logic
│   │   ├── CollectionService.ts         # Collection business logic
│   │   └── TaskCollectionService.ts     # Task-Collection relationships
│   │
│   └── __tests__/                       # Test files
│       ├── services/                    # Unit tests (with mocks)
│       │   ├── TaskService.test.ts
│       │   ├── CollectionService.test.ts
│       │   └── TaskCollectionService.test.ts
│       └── repositories/                # Integration tests
│           └── integration/
│               ├── TaskRepository.integration.test.ts
│               ├── CollectionRepository.integration.test.ts
│               └── TaskCollectionRepository.integration.test.ts
│
├── hooks/                               # Presentation layer hooks
│   ├── useTaskOperations.ts            # NOW uses TaskService
│   └── useCollections.ts               # NOW uses CollectionService
```

## Layer Responsibilities

### 🎨 Presentation Layer (Hooks & Components)
**What it does:**
- Manages React state
- Handles user interactions
- Displays data
- Calls services

**What it does NOT do:**
- Direct database access
- Business logic
- Data validation

### 🧠 Business Logic Layer (Services)
**What it does:**
- Business rules and validation
- Complex operations and orchestration
- Calculate next order values
- Validate constraints (e.g., "can't delete collection with tasks")
- Transform data between layers

**Example methods:**
```typescript
class TaskService {
  async createTask(data, userId)        // Calculates next order
  async markAsDone(taskId)              // Updates state
  async getTasksByCollection(collId)    // Orchestrates multiple queries
}
```

### 💾 Data Access Layer (Repositories)
**What it does:**
- CRUD operations ONLY
- Direct Appwrite database calls
- Query construction

**What it does NOT do:**
- Business logic
- Validation
- Complex orchestration

**Example methods:**
```typescript
interface ITaskRepository {
  findById(id: string): Promise<Task>
  findByUserId(userId: string): Promise<Task[]>
  create(data: CreateTaskData): Promise<Task>
  update(id: string, data: Partial<Task>): Promise<Task>
  delete(id: string): Promise<void>
}
```

## Testing Strategy

### 🧪 Unit Tests (Services)
- **Framework**: Vitest
- **Approach**: Mock repositories using interfaces
- **Coverage**: Business logic, validation, error handling
- **Speed**: Very fast (no real DB calls)

**Example:**
```typescript
describe('TaskService', () => {
  it('should calculate next order when creating task', async () => {
    // Mock repository returns highest order = 5
    const mockRepo = createMockRepo({ highestOrder: 5 });
    const service = new TaskService(mockRepo);
    
    const task = await service.createTask({ ... });
    
    expect(task.global_order).toBe(6); // Business logic tested!
  });
});
```

### 🔗 Integration Tests (Repositories)
- **Framework**: Vitest
- **Approach**: Mock Appwrite SDK (not real DB)
- **Coverage**: Database operations, query construction
- **Speed**: Fast (mocked SDK)

**Example:**
```typescript
describe('TaskRepository', () => {
  it('should fetch tasks by user ID', async () => {
    const mockDatabases = createMockAppwriteDB();
    const repo = new TaskRepository(mockDatabases);
    
    const tasks = await repo.findByUserId('user123');
    
    expect(mockDatabases.listDocuments).toHaveBeenCalledWith(
      DATABASE_ID,
      TABLES.TASKS,
      [Query.equal('user_id', 'user123')]
    );
  });
});
```

## Migration Steps

### Phase 1: Setup ✅
- [x] Install Vitest and testing dependencies
- [x] Create directory structure
- [x] Create this documentation

### Phase 2: Repositories ✅
- [ ] Create repository interfaces
- [ ] Implement TaskRepository
- [ ] Implement CollectionRepository
- [ ] Implement TaskCollectionRepository
- [ ] Write integration tests

### Phase 3: Services ✅
- [ ] Implement TaskService (with business logic)
- [ ] Implement CollectionService
- [ ] Implement TaskCollectionService
- [ ] Write unit tests with mocks

### Phase 4: Hooks Migration ✅
- [ ] Update useTaskOperations to use TaskService
- [ ] Update useCollections to use CollectionService
- [ ] Remove direct Appwrite calls from hooks

### Phase 5: Cleanup ✅
- [ ] Remove unused code
- [ ] Update components if needed
- [ ] Test entire flow

## Benefits

### ✅ Testability
- Easy to mock repositories
- Business logic isolated and testable
- Fast test execution

### ✅ Maintainability
- Clear separation of concerns
- Easy to locate bugs
- Single responsibility per layer

### ✅ Flexibility
- Can swap Appwrite for another DB
- Can add caching layer
- Can add analytics/logging

### ✅ Scalability
- New features follow same pattern
- Team members know where to add code
- Reduced coupling

## Anti-Patterns to Avoid

❌ **DON'T** put business logic in repositories
❌ **DON'T** access database directly from hooks/components
❌ **DON'T** skip interface definitions for repositories
❌ **DON'T** test implementation details
❌ **DO** keep layers independent
❌ **DO** inject dependencies (repositories into services)

## Example Usage Flow

```typescript
// 1. User clicks "Create Task" button
// 2. Component calls hook
const { createTask } = useTaskOperations();

// 3. Hook calls service
const taskService = new TaskService(taskRepository);
const newTask = await taskService.createTask(data, userId);

// 4. Service applies business logic
const nextOrder = await this.calculateNextOrder(userId);

// 5. Service calls repository
const task = await this.taskRepo.create({
  ...data,
  global_order: nextOrder
});

// 6. Repository makes Appwrite call
return await databases.createDocument(...);
```

## Testing Philosophy

> "Test the behavior, not the implementation"

- ✅ Test what the function does
- ✅ Test edge cases and error conditions
- ✅ Test business rules
- ❌ Don't test Appwrite SDK (assume it works)
- ❌ Don't test React internals

## Success Metrics

- [ ] 80%+ test coverage on services
- [ ] All business logic tested
- [ ] No direct DB calls from UI layer
- [ ] All repositories have interfaces
- [ ] Zero coupling between layers

---

**Last Updated**: 2025-10-03
**Status**: 🚧 In Progress
