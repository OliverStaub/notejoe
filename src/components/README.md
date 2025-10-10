# Components Directory Structure

## Overview
This directory contains all React components for the Notejoe application. Components are organized by feature/domain for better maintainability and discoverability.

## Directory Organization

### `/task`
Task management related components:
- `TaskList` - Main container with drag-and-drop functionality
- `TaskItem` - Individual task display and interactions
- `AddTaskForm` - Shared form logic for creating/editing tasks
- `AddTaskPopup` - Desktop modal for adding tasks
- `MobileAddTaskSheet` - Mobile bottom sheet for adding tasks

### `/navigation`
Navigation components:
- `Sidebar` - Desktop sidebar navigation with page actions
- `BottomNav` - Mobile bottom navigation bar

### `/layout`
Layout wrapper components:
- `AuthenticatedLayout` - Shared layout for authenticated pages (header, nav, auth check)

### `/tags`
Tag-related display components

### `/ui`
Shadcn/ui base components (Button, Input, Dialog, etc.)
**Note**: Only use these components for UI. Do not create custom styled components.

## Component Guidelines

### 1. Component Structure
```tsx
// Use functional components with TypeScript
interface ComponentProps {
  // Define all props with types
}

export function Component({ props }: ComponentProps) {
  // Component logic
  return <div>...</div>;
}
```

### 2. File Naming
- Components: `PascalCase.tsx` (e.g., `TaskList.tsx`)
- Utilities: `camelCase.ts` (e.g., `timeUtils.ts`)
- Types: `camelCase.ts` (e.g., `task.ts`)

### 3. Imports
When importing from feature folders, use barrel exports:
```tsx
// Good - use barrel export
import { TaskList, TaskItem } from '@/components/task';

// Avoid - direct imports
import TaskList from '@/components/task/TaskList';
```

### 4. Component Responsibilities
Each component should have a single, clear responsibility:
- **Display components**: Focus on rendering UI
- **Container components**: Handle data fetching and state
- **Layout components**: Provide structure and common elements

### 5. State Management
- Use local state for UI-only concerns
- Use hooks for shared logic
- Use context for cross-component state (auth, theme)

## Adding New Components

### For a New Feature
1. Create a new folder: `components/[feature-name]/`
2. Add components to the folder
3. Create `index.ts` with barrel exports:
```tsx
export { ComponentA } from './ComponentA';
export { ComponentB } from './ComponentB';
```

### For Existing Features
1. Add component to appropriate feature folder
2. Update the folder's `index.ts` with the export

## Component Dependencies

### External Libraries
- React 19
- Lucide React (icons)
- @dnd-kit (drag and drop)
- date-fns (date utilities)

### Internal Dependencies
- Always use Shadcn/ui components from `/ui`
- Import types from `/types`
- Import utilities from `/lib`
- Import hooks from `/hooks`

## Best Practices

### DO
✅ Keep components small and focused
✅ Use TypeScript for all props
✅ Extract repeated logic to hooks
✅ Use Shadcn/ui components for UI
✅ Write clear prop interfaces
✅ Handle loading and error states

### DON'T
❌ Create custom styled components (use Shadcn/ui)
❌ Put business logic in display components
❌ Use `any` type (be specific with types)
❌ Hardcode values (use constants/config)
❌ Ignore mobile responsiveness
❌ Mix concerns (display, data, logic)

## Testing Components
(To be implemented)
- Unit tests with Jest/React Testing Library
- Integration tests for user flows
- Visual regression tests with Storybook

## Performance Considerations
- Use `React.memo` for expensive renders
- Lazy load heavy components
- Optimize re-renders with proper dependencies
- Use proper keys in lists

## Accessibility
- Use semantic HTML elements
- Add proper ARIA labels
- Ensure keyboard navigation
- Test with screen readers
- Maintain color contrast ratios

## Questions?
Check the main PROJECT_STRUCTURE.md for overall architecture decisions and patterns.
