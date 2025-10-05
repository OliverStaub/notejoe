# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Important Instructions fom the human.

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
- Appwrite Database (direct frontend access)
- shadcn/ui components ONLY
- No custom CSS unless explicitly discussed
- Deployment: Appwrite Sites

## Important Rules

- NEVER add features without explicit agreement
- NEVER use custom CSS - only shadcn components
- Inform user before modifying appwrite.config.json
- Use git - free to delete unused files
- Do NOT change / edit tests unless explicitly prompted! i want the tests to keep the llms from doing unwanted stuff.

## Database

Schema managed in appwrite.config.json
Collections: tasks, notes, goals, daily_capacity, free_time_activities

### Development

```bash
npm run dev                 # Start development server with Turbopack
npm run build              # Build for production with Turbopack
npm run start              # Start production server
```

### Testing

```bash
npm run test               # Run Vitest tests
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

### Appwrite CLI

```bash
# Always set project context first
appwrite client --project-id 68d0124000216fb66c82  # DEV
appwrite client --project-id 68cc06b0001b7d5f8bd2  # PROD

# Common operations
appwrite client --debug    # Check current project
appwrite push tables       # Deploy schema changes to Appwrite
appwrite pull tables       # Pull latest schema from Appwrite
```

## Architecture Overview

### Tech Stack

- **Frontend**: Next.js 15.5 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4, Shadcn/ui components only
- **Backend**: Appwrite (BaaS) - authentication, database
- **Testing**: Vitest with @testing-library/react
- **Drag & Drop**: @dnd-kit
- **State**: React Context (auth), custom hooks (data fetching)

### 3-Layer Architecture (Refactoring in Progress)

**Current State**: Hooks directly access Appwrite database.

**Target State** (see `docs/REFACTORING_PLAN.md`):

```
UI/Hooks → Services (business logic) → Repositories (database access)
```

- **Presentation Layer**: React components + hooks (useTaskOperations, useCollections)
- **Business Logic Layer**: TaskService, CollectionService (will contain validation, ordering logic)
- **Data Access Layer**: Repository interfaces + Appwrite implementations (pure CRUD)

When making changes, follow the target architecture pattern. Services should be unit tested with mocked repositories. Repositories should be integration tested.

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

New users get 2 system collections auto-created:

- Backlog (order: 0, key: 'backlog')
- This Sprint (order: 1, key: 'this_sprint')

User-created collections start at order: 10+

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

```
NEXT_PUBLIC_APPWRITE_ENDPOINT       # Appwrite API endpoint
NEXT_PUBLIC_APPWRITE_PROJECT_ID     # Project ID (dev: 68d0124000216fb66c82)
ANTHROPIC_API_KEY                   # For AI features (optional)
APPWRITE_API_KEY                    # Server-side Appwrite API key
```

### Project IDs

- **DEV**: 68d0124000216fb66c82
- **PROD**: 68cc06b0001b7d5f8bd2

### TypeScript Configuration

- Target: ES2017
- Module: ESNext
- Path alias: `@/*` → `src/*`
- Strict mode enabled

## Testing Strategy

### Vitest Setup

- Test files: `__tests__/*.test.ts`
- Mock Appwrite SDK for unit tests
- Use @testing-library/react for component tests
- Target 80%+ coverage on services layer

### Testing Philosophy

- Test behavior, not implementation
- Mock repositories when testing services
- Mock Appwrite SDK when testing repositories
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
- User-level permissions on all database operations

### Authentication

- OAuth flow via Appwrite
- Session managed in AuthContext
- Protected routes wrapped in AuthenticatedLayout
- Success/failure redirects: `/auth/success`, `/auth/failure`

## Keyboard Shortcuts

- **N** - Add new task (desktop only)

## Common Pitfalls

1. **Don't access database directly from hooks** - use services (after refactoring)
2. **Don't forget both ordering systems** - global_order AND display_order
3. **Don't delete system collections** - check collection_key before delete
4. **Don't remove tasks from Backlog** - it's the default collection
5. **Don't use Next.js Pages Router patterns** - this uses App Router
6. **Don't add custom CSS** - use Shadcn/ui + Tailwind only
7. **Don't store tags as arrays** - they're comma-separated strings
8. **Don't set project context** - always run `appwrite client --project-id` first

## File Locations Reference

- Appwrite config: `src/lib/appwrite.ts` (DATABASE_ID, TABLES constants)
- Database constants: `src/lib/constants.ts`
- Type definitions: `src/types/task.ts`, `src/types/collection.ts`
- Task operations: `src/hooks/task/useTaskOperations.ts` (old), will move to services
- Collection operations: `src/hooks/useCollections.ts` (old), will move to services
- Authentication: `src/contexts/AuthContext.tsx`
- Main task page: `src/app/page.tsx`

## Development Workflow

1. Make changes incrementally
2. Run `npm run type-check` frequently (fastest feedback)
3. Run `npm run build` before committing (catches all errors)
4. Test manually in dev server (`npm run dev`)
5. Write tests for business logic in services layer
6. Use Appwrite CLI for schema changes (never manual edits)
7. Keep dev/prod projects in sync

## Git Notes

- Main branch: `main`
- Current branch: `develop`
- Feel free to delete unused files (git history preserved)
- Recent work: Removing budget feature, refactoring to 3-layer architecture
