# Components Documentation

## Overview
This directory contains all React components for the Notejoe task management application.

## Component Structure

### Core Components

#### `TaskList.tsx`
- **Purpose**: Main container for displaying and managing tasks
- **Features**: 
  - Drag-and-drop reordering using @dnd-kit
  - Loading/error/empty states
  - Task CRUD operations
- **Props**: 
  - `onEditTask?: (task: Task) => void` - Callback when a task is clicked for editing

#### `TaskItem.tsx`
- **Purpose**: Individual task display component
- **Features**:
  - Draggable via grip handle
  - Mark complete button
  - Shows deadline, estimated time, and tags
  - Click to edit functionality
- **Props**:
  - `task: Task` - The task object to display
  - `onMarkComplete: (taskId: string) => void` - Mark task as done
  - `onEdit: (task: Task) => void` - Open edit dialog

### Task Input Components

#### `AddTaskForm.tsx`
- **Purpose**: Shared form logic for creating/editing tasks
- **Used by**: AddTaskPopup (desktop) and MobileAddTaskSheet (mobile)
- **Features**: Title, deadline, estimated time, tags

#### `AddTaskPopup.tsx`
- **Purpose**: Desktop modal for adding/editing tasks
- **Trigger**: Keyboard shortcut 'N' or sidebar button

#### `MobileAddTaskSheet.tsx`
- **Purpose**: Mobile bottom sheet for adding/editing tasks
- **Trigger**: Floating action button

#### `InlineAddTaskForm.tsx`
- **Purpose**: Inline form variant (currently unused, consider removing)

### UI Components

#### `Sidebar.tsx`
- **Purpose**: Desktop navigation sidebar
- **Features**: Add task button, keyboard shortcut hint

#### `LoginForm.tsx`
- **Purpose**: Authentication form
- **Features**: Email/password login

### Date/Time Components

#### `DateTimePicker.tsx`
- **Purpose**: Combined date and time selection
- **Uses**: DateSelector and TimeSelector components

#### `DateSelector.tsx`
- **Purpose**: Calendar-based date picker with quick date options

#### `TimeSelector.tsx`
- **Purpose**: Hour/minute selection for estimated task time

### Tag Components

#### `TagSelector.tsx`
- **Purpose**: Tag selection dropdown for tasks
- **Features**: Predefined tag options (Morning, Good, Cool)

#### `tags/`
- **Purpose**: Tag display components
- Contains TagDisplay and individual tag rendering logic

### UI Library (`ui/`)
- Shadcn/ui components (Button, Dialog, Sheet, etc.)
- Do not modify directly - use shadcn CLI for updates

## Data Flow

1. **Authentication**: LoginForm → AuthContext → Show main app
2. **Task Display**: TaskList fetches tasks → Renders TaskItems
3. **Task Creation**: 
   - Desktop: Sidebar button/keyboard → AddTaskPopup → AddTaskForm
   - Mobile: FAB → MobileAddTaskSheet → AddTaskForm
4. **Task Editing**: Click TaskItem → Opens appropriate dialog with task data
5. **Task Reordering**: Drag TaskItem handle → @dnd-kit updates order → Sync with backend

## State Management

- **AuthContext**: User authentication state
- **useTaskOperations**: Custom hook for task CRUD operations
- Local component state for UI interactions

## Styling Guidelines

- Use Shadcn/ui components exclusively
- No custom CSS unless absolutely necessary
- Tailwind classes only
- Responsive design with md: breakpoint for desktop

## Future Improvements

1. Add more tag options and custom tag creation
2. Implement task search/filter functionality
3. Add task categories or projects
4. Implement recurring tasks
