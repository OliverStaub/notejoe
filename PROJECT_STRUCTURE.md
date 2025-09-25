# Notejoe - Project Structure & Architecture

## 🎯 Project Overview
Notejoe is a personal task management application built with Next.js, TypeScript, and Appwrite backend. It features a clean, minimalist design with drag-and-drop task reordering and separate mobile/desktop experiences.

## 🏗️ Technology Stack
- **Frontend**: Next.js 15.5, React 19, TypeScript
- **Styling**: Tailwind CSS, Shadcn/ui components
- **Backend**: Appwrite (BaaS)
- **Drag & Drop**: @dnd-kit
- **Forms**: React Hook Form + Zod validation
- **Date Handling**: date-fns

## 📁 Directory Structure

```
notejoe/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── page.tsx            # Main application page
│   │   ├── layout.tsx          # Root layout with auth provider
│   │   ├── globals.css         # Global styles and Tailwind
│   │   └── auth/               # Auth-related pages
│   │
│   ├── components/             # React components
│   │   ├── TaskList.tsx       # Main task container with DnD
│   │   ├── TaskItem.tsx       # Individual task component
│   │   ├── AddTaskForm.tsx    # Shared task form logic
│   │   ├── AddTaskPopup.tsx   # Desktop task modal
│   │   ├── MobileAddTaskSheet.tsx # Mobile task sheet
│   │   ├── Sidebar.tsx        # Desktop sidebar navigation
│   │   ├── LoginForm.tsx      # Authentication form
│   │   ├── DateTimePicker.tsx # Date/time selection
│   │   ├── TagSelector.tsx    # Tag selection component
│   │   ├── tags/              # Tag display components
│   │   └── ui/                # Shadcn/ui components
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── index.ts           # Hook exports
│   │   ├── useTaskOperations.ts # Task CRUD operations
│   │   └── useDebounce.ts     # Debounce utility hook
│   │
│   ├── lib/                    # Utilities and helpers
│   │   ├── appwrite.ts        # Appwrite client setup
│   │   ├── timeUtils.ts       # Time formatting utilities
│   │   └── utils.ts           # General utilities
│   │
│   ├── contexts/              # React contexts
│   │   └── AuthContext.tsx   # Authentication state
│   │
│   └── types/                 # TypeScript definitions
│       ├── task.ts            # Task interface
│       └── database.ts        # Database schema types
│
├── public/                    # Static assets
├── scripts/                   # Build/migration scripts
└── migrations/               # Database migrations
```

## 🔄 Data Flow

### Authentication Flow
1. User lands on `page.tsx` → `AuthContext` checks session
2. No session → Show `LoginForm`
3. Successful login → Store session → Show task interface

### Task Management Flow
1. `TaskList` fetches tasks via `useTaskOperations` hook
2. Tasks render as draggable `TaskItem` components
3. Create task:
   - Desktop: Press 'N' or click sidebar → `AddTaskPopup`
   - Mobile: Tap FAB → `MobileAddTaskSheet`
4. Edit task: Click any `TaskItem` → Opens appropriate dialog
5. Reorder: Drag handle → @dnd-kit handles reorder → Update backend
6. Complete: Click circle → Mark done → Remove from view

## 🗄️ Database Schema (Appwrite)

### Database: `notejoe`

#### Collection: `task`
- `title` (string, required, max: 255)
- `deadline` (datetime)
- `estimatedTime` (integer) - Time in minutes
- `tags` (string[]) - Array of tag values
- `order` (integer) - Sort order for drag & drop
- `status` (string) - 'active' or 'done'
- `userId` (string) - Owner's ID

## 🎨 UI/UX Principles

1. **Mobile-First Responsive**: Different UIs for mobile/desktop
2. **Minimal Design**: Clean, distraction-free interface
3. **Immediate Feedback**: Optimistic updates for all actions
4. **Keyboard Shortcuts**: 'N' to add task (desktop)
5. **Fixed Layout**: Header stays visible, only task list scrolls
6. **Shadcn/ui Only**: No custom CSS components

## 🚀 Key Features

- ✅ Drag & drop task reordering (desktop & mobile)
- ✅ Quick task completion
- ✅ Deadline and time estimation
- ✅ Tag categorization
- ✅ Mobile-optimized bottom sheet
- ✅ Desktop modal with keyboard shortcut
- ✅ Fixed header with scrollable task list
- ✅ User authentication

## 🔧 Development Guidelines

### Adding New Features
1. Use existing components when possible
2. Follow the established pattern (hooks for logic, components for UI)
3. Use Shadcn/ui components only - no custom CSS
4. Ensure mobile/desktop compatibility
5. Update type definitions in `types/`

### Code Style
- TypeScript with strict typing
- Functional components with hooks
- Clear JSDoc comments for complex functions
- Descriptive variable names
- Small, focused components

### State Management
- `AuthContext` for authentication
- `useTaskOperations` for task CRUD
- Local state for UI-only concerns
- No global state management (Redux/Zustand) needed currently

## 🐛 Known Issues & TODOs

### To Clean Up
- [ ] Remove unused `InlineAddTaskForm.tsx`
- [ ] Remove unused `DatePicker.tsx` (using DateSelector instead)
- [ ] Consider consolidating date/time components

### Future Enhancements
- [ ] Task search/filter functionality
- [ ] Custom tag creation
- [ ] Task categories/projects
- [ ] Recurring tasks
- [ ] Dark mode toggle
- [ ] Export functionality

## 📝 Environment Variables

Required in `.env.local`:
```
NEXT_PUBLIC_APPWRITE_ENDPOINT=
NEXT_PUBLIC_APPWRITE_PROJECT_ID=
NEXT_PUBLIC_APPWRITE_DATABASE_ID=
```

## 🛠️ Common Commands

```bash
# Development
npm run dev

# Type checking
npm run type-check

# Linting
npm run lint

# Build
npm run build

# Install new Shadcn component
npx shadcn@latest add [component-name]
```

## 📚 For Future LLMs/Developers

When working on this codebase:
1. **Check `src/components/README.md`** for component details
2. **Use `useTaskOperations`** hook for any task operations
3. **Follow existing patterns** - don't introduce new state management
4. **Test on mobile and desktop** - UX differs significantly
5. **Use Shadcn/ui components** - don't create custom UI components
6. **Maintain type safety** - Update types/ when adding features
