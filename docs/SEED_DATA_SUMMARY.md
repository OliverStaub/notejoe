# Seed Data Summary

This document describes all the test data created by `supabase/seed.sql`.

## Test User

```
Email: test@notejoe.com
Password: testpassword123
User ID: 00000000-0000-0000-0000-000000000001
```

## Collections

### System Collections (4)
- **Backlog** - gray, inbox icon
- **This Sprint** - blue, calendar icon
- **Success** - green, trophy icon
- **Activity** - purple, activity icon

### User Collections (4)
- **Work Projects** - red, briefcase icon, expanded
- **Personal** - yellow, home icon, expanded
- **Learning** - purple, book icon, collapsed
- **Side Projects** - green, code icon, expanded

## Tasks (12 total)

| # | Title | Description | Tags | Est. Time | State | Deadline | Edge Case |
|---|-------|-------------|------|-----------|-------|----------|-----------|
| 1 | Complete user authentication system | Full description with OAuth | auth,backend,security,high-priority | 120 min | new | +7 days | Multiple tags |
| 2 | Design homepage mockup | Figma mockups | design,frontend,ui | 180 min | **done** | +5 days | Short description |
| 3 | Fix typo in README | Update documentation typo | documentation,quick-fix | **5 min** | new | +1 day | **Minimum time** |
| 4 | Set up CI/CD pipeline | Full description with Docker | **null** | 90 min | **done** | +3 days | **No tags** |
| 5 | Database migration strategy | Very long description (250+ chars) | backend,database,infrastructure,planning | 480 min | new | +14 days | **Long description** |
| 6 | Buy milk | Get 2% milk from grocery store | personal,shopping | 15 min | new | +2 days | Very short title |
| 7 | Learn Rust programming language | Complete the Rust book | learning,rust,programming | **1200 min** | new | +90 days | **Far future deadline** |
| 8 | Submit tax documents | Gather receipts | personal,urgent,overdue | 60 min | new | **-3 days** | **Past deadline (overdue)** |
| 9 | Refactor payment module | Clean up legacy code | refactoring,backend,payments,stripe,security,testing,tech-debt,high-priority,sprint-2 | 300 min | new | +10 days | **9 tags (many)** |
| 10 | Update npm packages | Check vulnerabilities | maintenance,npm,a | 45 min | **done** | +4 days | Single character tag |
| 11 | API rate limiting: 100 req/min | With formula & special chars | backend,api,redis,performance | 150 min | new | +8 days | **Special chars in title** |
| 12 | Call dentist | **null** | personal,health | 10 min | new | +1 day | **No description** |

## Task Distribution in Collections

### This Sprint (4 tasks)
- Task 1: Complete user authentication system
- Task 3: Fix typo in README
- Task 4: Set up CI/CD pipeline ✅
- Task 9: Refactor payment module

### Backlog (3 tasks)
- Task 5: Database migration strategy
- Task 7: Learn Rust programming language
- Task 11: API rate limiting: 100 req/min

### Work Projects (5 tasks)
- Task 1: Complete user authentication system
- Task 4: Set up CI/CD pipeline ✅
- Task 5: Database migration strategy
- Task 9: Refactor payment module
- Task 11: API rate limiting: 100 req/min

### Personal (3 tasks)
- Task 6: Buy milk
- Task 8: Submit tax documents (⚠️ OVERDUE)
- Task 12: Call dentist

### Learning (1 task)
- Task 7: Learn Rust programming language

### Side Projects (2 tasks)
- Task 2: Design homepage mockup ✅
- Task 10: Update npm packages ✅

## Other Seed Data

### Successes (3)
1. Launched MVP successfully - milestone,launch - 2 days ago
2. Reached 100 users - growth,milestone - 5 days ago
3. Completed security audit - security,compliance - 10 days ago

### Notes (2)
1. "Remember to review the architecture diagrams before the team meeting"
2. "Ideas for new features: dark mode, keyboard shortcuts, mobile app"

### Activities (3)
1. Team standup - Daily sync - Office/Zoom - Alice,Bob,Charlie - meeting,daily
2. Coffee with mentor - Monthly catchup - Starbucks - John - mentorship,coffee
3. Gym workout - Strength training - Local gym - health,fitness

## Edge Cases Tested

The seed data includes these edge cases to test your application:

✅ **Null values**
- Task 4: No tags
- Task 12: No description

✅ **Extreme values**
- Task 3: Minimum estimated time (5 minutes)
- Task 7: Very long estimated time (1200 minutes = 20 hours)
- Task 7: Far future deadline (90 days)
- Task 8: Past deadline (overdue task)

✅ **Boundary conditions**
- Task 5: Very long description (250+ characters)
- Task 6: Very short title (8 characters)
- Task 9: Many tags (9 tags)
- Task 10: Single character tag ("a")

✅ **Special characters**
- Task 11: Colons, slashes, parentheses in title
- Task 11: Mathematical formula & ampersands in description

✅ **State variations**
- 3 completed tasks (state = 'done')
- 9 active tasks (state = 'new')

✅ **Collection distribution**
- Some tasks in multiple collections (e.g., Task 1 in both Sprint and Work Projects)
- Some collections with many tasks (Work Projects: 5)
- Some collections with few tasks (Learning: 1)

## How to Reset/Reload Seed Data

```bash
# Full reset: drops all data, reapplies migrations, reseeds
npm run db:reset

# Or using Supabase CLI directly
npx supabase db reset
```

The seed file runs automatically after migrations. No separate seed command needed!

## Using Seed Data in Tests

### E2E Tests (Playwright)

```typescript
import { test, expect } from '@playwright/test';

const TEST_USER = {
  email: 'test@notejoe.com',
  password: 'testpassword123',
};

test('should show overdue task', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.fill('[type="email"]', TEST_USER.email);
  await page.fill('[type="password"]', TEST_USER.password);
  await page.click('button[type="submit"]');

  // Check for overdue task (Task 8: Submit tax documents)
  await expect(page.locator('text=Submit tax documents')).toBeVisible();
  await expect(page.locator('text=overdue')).toBeVisible();
});
```

### Unit Tests (Vitest)

When testing services, you can reference the seed data structure:
- 12 tasks with specific characteristics
- 4 user collections with known names
- Test user ID: `00000000-0000-0000-0000-000000000001`

## Notes

- Seed data is **idempotent** - it clears existing test data before inserting
- Seed data is **identical** in local dev and CI/CD
- System collections are created by database trigger, seed ensures they exist
- All timestamps are relative (e.g., `now() + interval '7 days'`) so data stays relevant
