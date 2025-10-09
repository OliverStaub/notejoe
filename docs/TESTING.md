# Testing Guide

This guide explains how to run tests locally and in CI/CD, including database setup and seeding.

## Quick Start

```bash
# Full test suite (build + unit + db reset + E2E) - recommended before commits!
npm run test:full

# Run all tests (unit + E2E) with fresh database
npm run test:all

# Run just unit tests
npm run test

# Run E2E tests with fresh database
npm run test:e2e:fresh

# Run E2E tests (without resetting DB)
npm run test:e2e

# Run E2E tests with UI
npm run test:e2e:ui
```

## Test Database Setup

### Local Development

#### 1. Start Supabase
```bash
npx supabase start
```

This will:
- Start local Supabase with Docker
- Apply all migrations from `supabase/migrations/`
- **Automatically seed the database** with test data from `supabase/seed.sql`

#### 2. Reset and Reseed Database
```bash
# Full reset (drop all data, reapply migrations, reseed)
npm run db:reset

# Just reseed (without dropping data)
npm run db:seed

# Reset and seed in one command
npm run db:reset-seed
```

### Test User Credentials

The seed file creates a test user you can use for E2E tests:

```
Email: test@notejoe.com
Password: testpassword123
User ID: 00000000-0000-0000-0000-000000000001
```

### Seed Data Contents

The seed file (`supabase/seed.sql`) creates:

- **1 test user** (test@notejoe.com)
- **System collections** (Backlog, This Sprint, Success, Activity)
- **4 user collections** (Work Projects, Personal, Learning, Side Projects)
- **12 sample tasks** with edge cases:
  - Various tags (none, single, many)
  - Different estimated times (5 min to 1200 min)
  - Mix of 'new' and 'done' states
  - Past and future deadlines
  - Long and short descriptions
  - Special characters and null values
- **3 successes**
- **2 notes**
- **3 activities**

This data is **identical** in local development and CI/CD, ensuring consistent test behavior.

## Testing Strategy

### Unit Tests (Vitest)

**Location**: `__tests__/**/*.test.ts`

**What to test**:
- Business logic in services
- Repository interactions
- Utility functions
- React hooks (custom hooks only)

**Run**:
```bash
npm run test          # Watch mode
npm run test:ui       # With UI
npm run test:coverage # With coverage report
```

**Example**:
```typescript
import { describe, it, expect, vi } from 'vitest';
import { TaskService } from '@/lib/services/TaskService';

describe('TaskService', () => {
  it('should create task with minimum estimated time', async () => {
    const mockRepo = createMockRepository();
    const service = new TaskService(mockRepo);

    await expect(
      service.createTask({ estimatedTime: 3 })
    ).rejects.toThrow('Minimum 5 minutes');
  });
});
```

### E2E Tests (Playwright)

**Location**: `e2e/**/*.spec.ts`

**What to test**:
- User flows (login, create task, etc.)
- UI interactions
- Navigation
- Integration with real database

**Run**:
```bash
npm run test:e2e:fresh  # With fresh DB (recommended)
npm run test:e2e        # Use existing DB state
npm run test:e2e:ui     # Interactive UI mode
npm run test:e2e:debug  # Debug mode
```

**Example**:
```typescript
import { test, expect } from '@playwright/test';

const TEST_USER = {
  email: 'test@notejoe.com',
  password: 'testpassword123',
};

test('should create a new task', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.fill('[type="email"]', TEST_USER.email);
  await page.fill('[type="password"]', TEST_USER.password);
  await page.click('button[type="submit"]');

  // Create task
  await page.click('button:has-text("New Task")');
  await page.fill('input[name="title"]', 'My new task');
  await page.click('button:has-text("Create")');

  // Verify
  await expect(page.locator('text=My new task')).toBeVisible();
});
```

## CI/CD Testing

### GitHub Actions Workflow

The CI workflow (`.github/workflows/ci.yml`) automatically:

1. ✅ Starts local Supabase with Docker
2. ✅ Applies all migrations
3. ✅ Seeds the database with test data
4. ✅ Runs type checking
5. ✅ Runs linting
6. ✅ Runs unit tests
7. ✅ Builds the application
8. ✅ Installs Playwright browsers
9. ✅ Runs E2E tests
10. ✅ Uploads test artifacts

**No cloud database needed!** Everything runs locally in the CI environment.

### Environment Variables in CI

The CI workflow uses these environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc... # Standard local dev key
```

These are the **same values** you use for local development, ensuring consistency.

## Database Management Commands

### Reset Database
```bash
npm run db:reset
```
- Drops all data
- Reapplies all migrations
- Reseeds test data
- Use this when you've added new migrations

### Seed Database
```bash
npm run db:seed
```
- Runs `supabase/seed.sql`
- Idempotent (safe to run multiple times)
- Clears existing test data first

### Custom Seeding

To add more seed data, edit `supabase/seed.sql`:

```sql
-- Add your custom seed data
INSERT INTO public.tasks (user_id, title, description, ...)
VALUES ('00000000-0000-0000-0000-000000000001', 'New task', ...);
```

Then run:
```bash
npm run db:seed
```

## Common Workflows

### Adding a New Feature

1. Write unit tests for business logic
2. Implement the feature
3. Add E2E tests for user flows
4. Run tests: `npm run test:all`

### Before Committing

```bash
# Recommended: Run full test suite
npm run test:full  # Build + unit tests + db reset + E2E tests

# Or run individual checks
npm run check-all  # Type check + lint
npm run test       # Unit tests
npm run build      # Verify build works
```

### Debugging E2E Tests

```bash
# Interactive UI mode (best for debugging)
npm run test:e2e:ui

# Debug mode with breakpoints
npm run test:e2e:debug

# Run specific test file
npx playwright test e2e/login.spec.ts

# Run with headed browser
npx playwright test --headed
```

### Viewing Test Results

**Playwright Report** (after test run):
```bash
npx playwright show-report
```

**Vitest UI** (during test run):
```bash
npm run test:ui
```

## Troubleshooting

### "Connection refused" in tests

**Problem**: Can't connect to Supabase

**Solution**:
```bash
# Check if Supabase is running
npx supabase status

# If not running, start it
npx supabase start
```

### "User not found" in E2E tests

**Problem**: Test user doesn't exist

**Solution**:
```bash
# Reseed the database
npm run db:seed
```

### E2E tests failing randomly

**Problem**: Database state is inconsistent

**Solution**:
```bash
# Always use fresh DB for E2E tests
npm run test:e2e:fresh
```

### "Port already in use"

**Problem**: Another Supabase instance is running

**Solution**:
```bash
# Stop all Supabase instances
npx supabase stop

# Start fresh
npx supabase start
```

### Playwright can't find elements

**Problem**: Selectors are wrong or timing issues

**Solution**:
```bash
# Run with UI to inspect
npm run test:e2e:ui

# Use Playwright inspector
npm run test:e2e:debug
```

## Best Practices

### ✅ DO

- Reset database before E2E tests: `npm run test:e2e:fresh`
- Use test user credentials from seed file
- Mock external APIs in unit tests
- Test business logic, not implementation details
- Write E2E tests for critical user flows
- Keep E2E tests focused and fast
- Use meaningful test descriptions

### ❌ DON'T

- Don't test internal implementation details
- Don't create users manually in E2E tests (use seed data)
- Don't commit `.env.local` with real credentials
- Don't run E2E tests against production database
- Don't skip tests in CI/CD
- Don't forget to await async operations

## Test Coverage Goals

- **Services**: 80%+ coverage
- **Repositories**: 70%+ coverage
- **Critical user flows**: 100% E2E coverage
- **Components**: Test behavior, not markup

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Library Best Practices](https://testing-library.com/docs/queries/about)
- [Supabase Local Development](https://supabase.com/docs/guides/cli/local-development)
