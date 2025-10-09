# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ CRITICAL DATABASE RULES ⚠️

**NEVER PUSH TO PRODUCTION DATABASE:**
- NEVER run `npx supabase db push` without explicit user approval
- NEVER run `npx supabase db push` without `--dry-run` first
- NEVER modify production data
- ALWAYS use local database for development: `npx supabase db reset`
- Production database changes are ONLY done by the human

## Important Instructions from the human

# Digital Bullet Journal Project

## Core Principles

- Iterative development: Small incremental changes only
- Question-first approach: Ask before assuming features
- Minimal changes: Add minimum needed to make it work
- User interaction required: No complex automatic workflows

## Screenshot Testing Tool

When debugging web apps, use the screenshot tool at ./app-screenshot-tester/:

- Capture: `npm run capture -- <URL>`
- Analyze: `npm run analyze -- ../.claude-screenshots/<project>/<capture-id>`
- Test with auto-start: `npm run test-app -- --start-command "npm run dev" --url <URL>`
- View screenshots: Use Read tool on PNG files in .claude-screenshots/

Example: `npm run capture -- http://localhost:3000 --duration 3000`

## Tech Stack

- Next.js (App Router)
- Supabase (PostgreSQL) - direct frontend access with RLS
- shadcn/ui components ONLY
- No custom CSS unless explicitly discussed
- Deployment: Vercel

## Important Rules

- NEVER add features without explicit agreement
- NEVER use custom CSS - only shadcn components
- NEVER push to production database (see CRITICAL DATABASE RULES above)
- Use git - free to delete unused files
- Do NOT change / edit tests unless explicitly prompted! i want the tests to keep the llms from doing unwanted stuff.

## Database

Schema managed in `supabase/migrations/*.sql`
Tables: tasks, collections, task_collections, notes, note_collections, successes, activities, activity_plans
See SUPABASE_CHEATSHEET.md for detailed commands

### Development

```bash
npm run dev                 # Start development server with Turbopack
npm run build              # Build for production with Turbopack
npm run start              # Start production server
```

### Testing

```bash
npm run test               # Run Vitest tests once and exit
npm run test:watch         # Run Vitest in watch mode
npm run test:ui            # Run Vitest with UI
npm run test:coverage      # Run tests with coverage report
```

### Linting & Type Checking

```bash
npm run type-check         # TypeScript type checking (fastest error detection)
npm run lint               # ESLint check
npm run lint:fix           # Auto-fix ESLint errors
npm run check-all          # Run type-check + lint
```

### Supabase CLI (Local Development Only)

```bash
# Start local Supabase (Docker)
npx supabase start

# Apply new migrations
npx supabase migration up

# Reset local database (delete everything, reapply all migrations)
npx supabase db reset

# Generate types from database
npx supabase gen types typescript --local > src/types/supabase.ts

# View database in browser
# Open http://localhost:54323

# ⚠️ NEVER RUN THESE WITHOUT EXPLICIT APPROVAL:
# npx supabase db push              # Pushes to PRODUCTION
# npx supabase link                 # Links to PRODUCTION project
```

See SUPABASE_CHEATSHEET.md for complete reference.

## Architecture Overview

### Tech Stack

- **Frontend**: Next.js 15.5 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4, Shadcn/ui components only
- **Backend**: Supabase (PostgreSQL) - authentication, database, RLS
- **Testing**: Vitest with @testing-library/react
- **Drag & Drop**: @dnd-kit
- **State**: React Context (auth), custom hooks (data fetching)

### 3-Layer Architecture

```
UI/Hooks → Services (business logic) → Repositories (database access)
```

- **Presentation Layer**: React components + hooks (useTaskOperations, useCollections)
- **Business Logic Layer**: TaskService, CollectionService (validation, ordering logic)
- **Data Access Layer**: Repository interfaces + Supabase implementations (pure CRUD)

Services are unit tested with mocked repositories. Repositories use Supabase client directly.

### Next.js App Router Patterns

- All components are **Server Components by default** unless marked `'use client'`
- Authentication check happens in `AuthenticatedLayout` (not per-page)
- Path alias: `@/*` maps to `src/*`
- Uses Turbopack for faster builds
- Static export disabled to support API routes

## Database Schema

### Collections

**tasks** - Task documents

- `title`, `description`, `tags` (comma-separated string)
- `estimated_time` (minutes, min: 5)
- `state`: 'new' | 'done'
- `deadline` (ISO datetime)
- `global_order` (integer) - for main list drag & drop ordering
- `user_id` - owner

**collections** - Task collection folders

- `name`, `color`, `icon`
- `collection_type`: 'system' | 'user'
- `collection_key`: 'backlog' | 'this_sprint' (only for system collections)
- `display_order` - sort order in sidebar
- `parent_id` - for nested collections (1 level deep)
- `is_expanded` - sidebar UI state
- `user_id` - owner

**task_collections** - Many-to-many relationships

- `task_id`, `collection_id`
- `display_order` - sort order within specific collection
- `user_id`, `added_at`

### Key Relationships

1. Tasks are only in the collections explicitly selected by the user
2. Tasks can be in multiple collections simultaneously (including zero collections)
3. System collections (Backlog, This Sprint) cannot be deleted
4. Collections can have 1 level of nesting (parent_id)
5. When creating a task, the currently active collection is preselected
6. Default deadline for new tasks is set to one week from creation date

## Critical Patterns

### Task Ordering

**Two separate ordering systems:**

1. **global_order** - Orders tasks in the main list view (independent of collections)
2. **display_order** - Orders tasks within each specific collection (in task_collections table)

When creating a task, calculate the next `global_order` by querying max order + 1. When adding to a collection, calculate next `display_order` for that collection.

### Collection Initialization

New users get 4 system collections auto-created by database trigger:

- Backlog (order: 0, key: 'backlog')
- This Sprint (order: 1, key: 'this_sprint')
- Success (order: 2, key: 'success')
- Activity (order: 3, key: 'activity')

User-created collections start at order: 10+

Collections are created automatically via PostgreSQL trigger when user signs up (see migration 20250109000000_auto_initialize_collections.sql)

### Drag & Drop Implementation

Uses @dnd-kit with:

- `DndContext` wrapper in TaskList
- `SortableContext` with task IDs
- `useSortable` in TaskItem
- Calculate new order values on `handleDragEnd`
- Update database with new orders
- Optimistic UI updates

### Mobile-First Design

- Desktop: Sidebar navigation, Dialog modals, keyboard shortcuts
- Mobile: Bottom navigation (BottomNav), Sheet modals, touch-friendly
- Breakpoint: 768px (md)
- Components adapt using Tailwind responsive classes
- **Never add custom CSS** - use Shadcn/ui + Tailwind only

## Environment & Configuration

### Environment Variables

**Local (.env.local):**
```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...  # From npx supabase status
```

**Production (.env.production.local):**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-prod-anon-key  # From Supabase dashboard
```

**Optional:**
```
ANTHROPIC_API_KEY  # For AI features (future)
```

### TypeScript Configuration

- Target: ES2017
- Module: ESNext
- Path alias: `@/*` → `src/*`
- Strict mode enabled

## Testing Strategy

### Vitest Setup

- Test files: `__tests__/*.test.ts`
- Mock Supabase client for unit tests
- Use @testing-library/react for component tests
- Target 80%+ coverage on services layer

### Testing Philosophy

- Test behavior, not implementation
- Mock repositories when testing services
- Mock Supabase client when testing repositories
- Test business rules and edge cases

## Important Constraints

### UI Components

- **Only use Shadcn/ui components** - never create custom CSS components
- All components already exist in `src/components/ui/`
- Use Tailwind utilities for styling

### Data Validation

- Tasks must have minimum 5 minutes estimated_time
- Tags stored as comma-separated string (not array)
- All operations require user authentication
- Row Level Security (RLS) enforces user-level permissions
- Input sanitization via Zod schemas (see `src/lib/validation/schemas.ts`)

### Authentication

- Email/password auth via Supabase
- Login page: `/login`
- Session managed in AuthContext (Supabase JWT tokens)
- Protected routes wrapped in AuthenticatedLayout
- RLS policies automatically enforce `auth.uid() = user_id`

## Keyboard Shortcuts

- **N** - Add new task (desktop only)

## Common Pitfalls

1. **Don't push to production database** - NEVER run `npx supabase db push` without approval
2. **Don't access database directly from hooks** - use services pattern
3. **Don't forget both ordering systems** - global_order AND display_order
4. **Don't delete system collections** - check collection_key before delete
5. **Don't use Next.js Pages Router patterns** - this uses App Router
6. **Don't add custom CSS** - use Shadcn/ui + Tailwind only
7. **Don't store tags as arrays** - they're comma-separated strings
8. **Don't use Appwrite field names** - use Supabase conventions (id, created_at, updated_at)
9. **Don't bypass RLS** - use SECURITY DEFINER only when necessary (like triggers)
10. **Don't manually create collections** - they're auto-created by database trigger on signup

## File Locations Reference

- Supabase client: `src/lib/supabase.ts` (client, TABLES constants)
- Database migrations: `supabase/migrations/*.sql`
- Generated types: `src/types/supabase.ts` (auto-generated, don't edit manually)
- App types: `src/types/task.ts`, `src/types/collection.ts`, etc.
- Repositories: `src/lib/repositories/*.ts`
- Services: `src/lib/services/*.ts`
- Validation: `src/lib/validation/schemas.ts`
- Security: `src/lib/security/sanitization.ts`
- Authentication: `src/contexts/AuthContext.tsx`
- Login page: `src/app/login/page.tsx`
- Main task page: `src/app/page.tsx`

## Development Workflow

1. Make changes incrementally
2. Run `npm run type-check` frequently (fastest feedback)
3. Run `npm run test:full` before committing (build + tests + E2E)
4. Test manually in dev server (`npm run dev`)
5. Write tests for business logic in services layer
6. For database changes:
   - Create new migration: `npx supabase migration new migration_name`
   - Edit the `.sql` file in `supabase/migrations/`
   - Apply locally: `npx supabase db reset`
   - Regenerate types: `npx supabase gen types typescript --local > src/types/supabase.ts`
   - Test thoroughly
   - ⚠️ NEVER push to prod without explicit approval

## Git Notes

- Main branch: `main`
- Current branch: `develop`
- Feel free to delete unused files (git history preserved)
- Recent work: Migrated from Appwrite to Supabase

## Additional Documentation

- `SUPABASE_CHEATSHEET.md` - Quick reference for Supabase CLI commands
- `SUPABASE_SETUP.md` - Complete setup guide for local and production
- `SECURITY.md` - Security features and RLS policies
- `docs/REFACTORING_PLAN.md` - Architecture refactoring notes (may be outdated)
