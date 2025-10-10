# Notejoe - Project Structure & Architecture

## 🎯 Project Overview

Notejoe is a personal productivity application with task management and collection organization features. Built with Next.js, TypeScript, and Appwrite backend, it features a clean, minimalist design with mobile-first responsive layouts.

## 🏗️ Technology Stack

- **Frontend**: Next.js 15.5, React 19, TypeScript
- **Styling**: Tailwind CSS, Shadcn/ui components
- **Backend**: Appwrite (BaaS - Backend as a Service)
- **Drag & Drop**: @dnd-kit (for task reordering)
- **Date Handling**: date-fns
- **State Management**: React Context (Auth), React hooks (data fetching)

## 📁 Directory Structure

```
notejoe/
├── src/
│   ├── app/                           # Next.js app directory (routes)
│   │   ├── page.tsx                   # Main tasks page (default route)
│   │   ├── layout.tsx                 # Root layout with providers
│   │   ├── globals.css                # Global styles and Tailwind
│   │   ├── auth/                      # Authentication flow pages
│   │   │   ├── success/page.tsx       # OAuth success redirect
│   │   │   └── failure/page.tsx       # OAuth failure redirect
│   │   └── api/                       # API routes (if any)
│   │
│   ├── components/                    # React components
│   │   ├── task/                      # Task management components
│   │   │   ├── AddTaskForm.tsx        # Task creation/edit form logic
│   │   │   ├── AddTaskPopup.tsx       # Desktop task creation dialog
│   │   │   ├── MobileAddTaskSheet.tsx # Mobile task creation sheet
│   │   │   ├── TaskItem.tsx           # Individual task display
│   │   │   ├── TaskList.tsx           # Task list with drag & drop
│   │   │   ├── TagSelector.tsx        # Tag input component
│   │   │   └── index.ts               # Barrel exports
│   │   │
│   │   ├── collections/               # Collection management components
│   │   │   ├── CollectionDialog.tsx   # Create/edit collection dialog
│   │   │   └── index.ts               # Barrel exports
│   │   │
│   │   ├── tags/                      # Tag display components
│   │   │   ├── TagDisplay.tsx         # Tag chip display with remove
│   │   │   └── index.ts               # Barrel exports
│   │   │
│   │   ├── navigation/                # Navigation components
│   │   │   └── index.ts               # Barrel exports
│   │   │
│   │   ├── layout/                    # Layout wrapper components
│   │   │   └── AuthenticatedLayout.tsx # Main authenticated layout
│   │   │
│   │   ├── ui/                        # Shadcn/ui base components
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── textarea.tsx
│   │   │   └── ... (other shadcn components)
│   │   │
│   │   ├── Sidebar.tsx                # Desktop sidebar navigation
│   │   ├── BottomNav.tsx              # Mobile bottom navigation
│   │   ├── LoginForm.tsx              # Authentication form
│   │   ├── DateTimePicker.tsx         # Date/time selection
│   │   ├── DateSelector.tsx           # Date picker component
│   │   └── TimeSelector.tsx           # Time picker component
│   │
│   ├── hooks/                         # Custom React hooks
│   │   ├── task/                      # Task-related hooks
│   │   │   ├── useTaskForm.ts         # Form state management for tasks
│   │   │   ├── useTaskOperations.ts   # Task CRUD operations
│   │   │   ├── useTaskFormSubmission.ts # Task form submission logic
│   │   │   └── index.ts               # Barrel exports
│   │   │
│   │   ├── useCollections.ts          # Collection CRUD operations
│   │   └── index.ts                   # Hook exports
│   │
│   ├── lib/                           # Utilities and helpers
│   │   ├── appwrite.ts                # Appwrite client & config
│   │   ├── constants.ts               # App-wide constants
│   │   ├── navigation.ts              # Navigation config & utilities
│   │   ├── timeUtils.ts               # Time formatting utilities
│   │   ├── utils.ts                   # General utilities (cn, etc.)
│   │   └── task/                      # Task-specific utilities
│   │
│   ├── contexts/                      # React contexts
│   │   └── AuthContext.tsx            # Authentication state & session
│   │
│   └── types/                         # TypeScript type definitions
│       ├── task.ts                    # Task interface & related types
│       └── collection.ts              # Collection & TaskCollection types
│
├── public/                            # Static assets
├── scripts/                           # Build/utility scripts
├── migrations/                        # Database migrations
├── sites/                             # Appwrite sites configuration
├── appwrite.config.json               # Appwrite project configuration
├── components.json                    # Shadcn/ui configuration
└── package.json                       # Dependencies & scripts
```

## 🗄️ Database Schema (Appwrite)

### Database: `notejoe`

#### Collection: `tasks`

Primary task data storage.

**Columns:**
- `title` (string, required, max: 255) - Task name
- `description` (string, optional, max: 1000) - Task details
- `tags` (string, optional, max: 500) - Comma-separated tags
- `estimated_time` (integer, required, min: 1, max: 10080) - Minutes
- `state` (enum: 'new' | 'done', required) - Task status
- `deadline` (datetime, required) - Task due date
- `user_id` (string, required, max: 255) - Owner reference
- `global_order` (integer, optional) - Global sort order for DnD

**Indexes:**
- `idx_user_state` (user_id ASC, state ASC) - For filtering user's active tasks

#### Collection: `collections`

Task organization folders/lists.

**Columns:**
- `name` (string, required, max: 100) - Collection name
- `user_id` (string, required, max: 255) - Owner reference
- `parent_id` (string, optional, max: 255) - For nested collections
- `collection_type` (enum: 'system' | 'user', required) - Type of collection
- `collection_key` (enum: 'backlog' | 'today' | 'this_sprint', optional) - System collection identifier
- `display_order` (integer, optional, 0-999999) - Sort order
- `color` (string, optional, max: 10) - UI color code
- `icon` (string, optional, max: 50) - Icon identifier
- `is_expanded` (boolean, optional) - Sidebar expanded state

**Indexes:**
- `idx_user_collections` (user_id ASC) - User's collections
- `idx_parent` (parent_id ASC) - Subcollection lookup
- `idx_user_key` (user_id ASC, collection_key ASC, UNIQUE) - Prevent duplicate system collections

**System Collections:**
- **Backlog**: Default collection, all new tasks go here
- **Today**: Tasks scheduled for today
- **This Sprint**: Tasks in current sprint

#### Collection: `task_collections`

Many-to-many relationship between tasks and collections.

**Columns:**
- `task_id` (string, required, max: 255) - Task reference
- `collection_id` (string, required, max: 255) - Collection reference
- `display_order` (integer, optional, 0-999999) - Sort order within collection
- `user_id` (string, required, max: 255) - Owner reference
- `added_at` (datetime, optional) - When task was added

**Indexes:**
- `idx_task_collection` (task_id ASC, collection_id ASC, UNIQUE) - Prevent duplicates
- `idx_collection_tasks` (collection_id ASC, display_order ASC) - Efficient collection queries
- `idx_user_tasks` (user_id ASC) - User's task-collection relationships

## 🔄 Data Flow & Architecture

### Authentication Flow

1. User lands → `AuthContext` checks session via Appwrite
2. No session → `LoginForm` with OAuth options
3. Login success → Redirect to `/auth/success` → Store session → Navigate to `/`
4. Login failure → Redirect to `/auth/failure` → Show error
5. All protected pages wrapped in `AuthenticatedLayout`

### Task Management Flow

**Fetching Tasks:**
```
Page → useTaskOperations.fetchTasks() 
     → Appwrite query (user_id, state='new', ordered by global_order)
     → Tasks displayed in TaskList
```

**Creating Tasks:**
```
Desktop: Press 'N' or click button → AddTaskPopup (Dialog)
Mobile: Tap FAB → MobileAddTaskSheet (Sheet)
     ↓
Both use → AddTaskForm component
          → useTaskForm hook (form state)
          → useTaskOperations.createTask()
          → Appwrite.createDocument()
          → Success → Close dialog → Refresh list
```

**Updating Tasks:**
```
Click TaskItem → Open edit dialog
     → Pre-populate AddTaskForm with existing data
     → useTaskOperations.updateTask()
     → Appwrite.updateDocument()
```

**Reordering Tasks:**
```
Drag task handle → @dnd-kit sensors detect
     → DragEnd event with old/new positions
     → Calculate new global_order values
     → Batch update via useTaskOperations
     → Optimistic UI update
```

**Completing Tasks:**
```
Click task checkbox → useTaskOperations.markTaskAsDone()
     → Update state to 'done'
     → Task removed from view (query filters 'new' only)
```

### Collection Management Flow

**Initializing Collections:**
```
First login → useCollections.initializeUserCollections()
     → Creates 3 system collections: Backlog, Today, This Sprint
     → Each has unique collection_key and display_order
```

**Fetching Collections:**
```
Sidebar → useCollections.fetchCollections()
     → Appwrite query (user_id, ordered by display_order)
     → Build tree structure (parent/child relationships)
     → Return CollectionWithChildren[]
```

**Adding Task to Collection:**
```
Create task → useCollections.addTaskToCollection(taskId, 'backlog')
     → Check if already exists
     → Get next display_order in collection
     → Create TaskCollection relationship document
```

**Viewing Collection Tasks:**
```
Click collection → useTaskOperations.fetchTasksByCollection(collectionId)
     → Query task_collections for collection_id
     → Get task IDs in display_order
     → Query tasks table for those IDs
     → Return ordered tasks
```

## 🎨 Component Architecture

### Core Layout Components

**AuthenticatedLayout** (`components/layout/AuthenticatedLayout.tsx`)
- Wraps all authenticated pages
- Checks authentication state
- Shows Sidebar (desktop) or BottomNav (mobile)
- Provides consistent header with user info
- Handles loading states

**Sidebar** (`components/Sidebar.tsx`)
- Desktop-only navigation (hidden on mobile)
- Shows collections in tree structure
- Add new collection button
- Page actions (Add Task)
- Keyboard shortcuts

**BottomNav** (`components/BottomNav.tsx`)
- Mobile-only navigation (hidden on desktop)
- Fixed bottom position
- Icon-based navigation
- Active route highlighting

### Task Components

**TaskList** (`components/task/TaskList.tsx`)
- Container for task items
- Implements @dnd-kit for drag & drop
- Handles reordering logic
- Shows empty state
- Manages optimistic updates

**TaskItem** (`components/task/TaskItem.tsx`)
- Individual task display
- Shows title, deadline, estimated time, tags
- Completion checkbox
- Edit on click
- Drag handle
- Mobile/desktop responsive

**AddTaskForm** (`components/task/AddTaskForm.tsx`)
- Shared form logic for create/edit
- Uses useTaskForm hook for state
- Validation (title, estimated_time >= 5, deadline)
- Tag management (add/remove)
- Date/time picker integration
- Responsive layout (stacked on mobile)

**AddTaskPopup** (`components/task/AddTaskPopup.tsx`)
- Desktop dialog wrapper
- Keyboard shortcut trigger ('N')
- Uses Dialog from shadcn/ui

**MobileAddTaskSheet** (`components/task/MobileAddTaskSheet.tsx`)
- Mobile sheet wrapper
- Triggered by FAB
- Uses Sheet from shadcn/ui
- Slides up from bottom

### Collection Components

**CollectionDialog** (`components/collections/CollectionDialog.tsx`)
- Create/edit collection form
- Name, color, icon selection
- Parent collection selection (for nested)
- Uses Dialog from shadcn/ui

### Tag Components

**TagDisplay** (`components/tags/TagDisplay.tsx`)
- Displays tags as chips
- Variant: 'editable' (with remove X) or 'readonly'
- Comma-separated tag string parsing
- Color-coded badges

## 🔧 Custom Hooks

### Task Hooks (`hooks/task/`)

**useTaskForm.ts**
- Manages form state (title, description, estimatedTime, deadline, tags)
- Tag management (add, remove, current tag input)
- Validation logic (minimum 5 minutes, required fields)
- Form data transformation for submission
- Reset functionality

**useTaskOperations.ts**
- CRUD operations for tasks
- `fetchTasks()` - Get user's active tasks
- `fetchTasksByCollection(collectionId)` - Get tasks in collection
- `createTask(data)` - Create new task with proper ordering
- `updateTask(taskId, updates)` - Update existing task
- `markTaskAsDone(taskId)` - Change state to 'done'
- Error handling and loading states

**useTaskFormSubmission.ts**
- Handles form submission logic
- Coordinates between form and operations
- Success/error callbacks

### Collection Hook

**useCollections.ts** (`hooks/useCollections.ts`)
- CRUD operations for collections
- `fetchCollections()` - Get user's collections as tree
- `createCollection(data)` - Create new collection
- `updateCollection(id, updates)` - Update existing
- `deleteCollection(id)` - Delete empty collection
- `addTaskToCollection(taskId, collectionId)` - Link task
- `removeTaskFromCollection(taskId, collectionId)` - Unlink task
- `reorderTasksInCollection(collectionId, taskIds)` - Reorder
- `initializeUserCollections()` - Setup defaults for new users

## 🎯 Key Features

### Task Management
- Create, read, update, delete tasks
- Drag & drop reordering
- Tag categorization
- Deadline and time estimation
- Mark as complete
- Keyboard shortcuts (desktop)

### Collection Organization
- System collections (Backlog, Today, This Sprint)
- User-created collections
- Nested collections (parent/child)
- Multiple collections per task
- Collection-specific task ordering

### Responsive Design
- Desktop: Sidebar navigation, dialog modals, drag & drop
- Mobile: Bottom navigation, sheet modals, touch-friendly
- Shared components adapt to screen size
- Mobile-first CSS approach

### Authentication
- OAuth integration (via Appwrite)
- Session management
- Protected routes
- User-specific data isolation

## 🎨 UI/UX Principles

1. **Shadcn/ui Only**: All UI components from shadcn/ui library, no custom CSS components
2. **Mobile-First**: Design for mobile, enhance for desktop
3. **Minimal Design**: Clean, distraction-free interface
4. **Immediate Feedback**: Optimistic updates for all actions
5. **Keyboard Shortcuts**: Desktop productivity (e.g., 'N' to add task)
6. **Consistent Patterns**: Same interaction patterns across features
7. **Accessibility**: Semantic HTML, keyboard navigation, ARIA labels

## 🔐 Security & Permissions

- All database collections use user-level permissions
- Permissions: `create("users")`, `read("users")`, `update("users")`, `delete("users")`
- Users can only access their own data
- No anonymous access
- Session-based authentication via Appwrite

## 📦 State Management

- **Authentication**: React Context (`AuthContext`)
- **Task Data**: React Query pattern via custom hooks
- **Form State**: Local component state + custom hooks
- **Loading States**: Per-hook loading flags
- **Error Handling**: Per-hook error state + user-facing alerts

## 🚀 Development Workflow

1. **No Custom CSS**: Use shadcn/ui components and Tailwind utilities only
2. **Iterative Changes**: Small, incremental updates
3. **Component Reuse**: Extract shared logic into hooks/components
4. **Type Safety**: TypeScript for all code
5. **Git-Friendly**: Feel free to delete unused files (git history preserved)
6. **Database Changes**: Update appwrite.config.json, then push via CLI

## 📝 Notes for Future LLMs

- Project uses Next.js App Router (not Pages Router)
- All components are Server Components unless marked 'use client'
- Authentication check happens in layout, not per-page
- Task ordering uses global_order for main list, display_order per collection
- Tags stored as comma-separated string (not array in DB)
- Collections can be nested (parent_id), but only 1 level deep currently
- System collections cannot be deleted, identified by collection_key
- Backlog is the default collection for all new tasks
- All task operations require user authentication (user_id filter)
