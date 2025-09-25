# Notejoe - Project Structure & Architecture

## 🎯 Project Overview
Notejoe is a personal productivity application with task management and budgeting features. Built with Next.js, TypeScript, and Appwrite backend, it features a clean, minimalist design with mobile-first responsive layouts.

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
│   │   ├── page.tsx            # Tasks page (default route)
│   │   ├── layout.tsx          # Root layout with auth provider
│   │   ├── globals.css         # Global styles and Tailwind
│   │   ├── budget/             # Budget feature pages
│   │   │   └── page.tsx        # Budget main page
│   │   └── auth/               # Auth-related pages
│   │
│   ├── components/             # React components
│   │   ├── task/               # Task-related components
│   │   │   ├── index.ts        # Barrel export for task components
│   │   │   └── (components referenced below)
│   │   ├── navigation/         # Navigation components
│   │   │   ├── index.ts        # Barrel export for nav components
│   │   │   └── (components referenced below)
│   │   ├── layout/             # Layout components
│   │   │   └── AuthenticatedLayout.tsx # Shared authenticated page layout
│   │   ├── tags/               # Tag display components
│   │   ├── ui/                 # Shadcn/ui base components
│   │   ├── TaskList.tsx        # Main task container with DnD
│   │   ├── TaskItem.tsx        # Individual task component
│   │   ├── AddTaskForm.tsx     # Shared task form logic
│   │   ├── AddTaskPopup.tsx    # Desktop task modal
│   │   ├── MobileAddTaskSheet.tsx # Mobile task sheet
│   │   ├── Sidebar.tsx         # Desktop sidebar navigation
│   │   ├── BottomNav.tsx       # Mobile bottom navigation
│   │   ├── LoginForm.tsx       # Authentication form
│   │   ├── DateTimePicker.tsx  # Date/time selection
│   │   └── TagSelector.tsx     # Tag selection component
│   │
│   ├── hooks/                  # Custom React hooks
│   │   ├── index.ts           # Hook exports
│   │   ├── useTaskOperations.ts # Task CRUD operations
│   │   └── useDebounce.ts     # Debounce utility hook
│   │
│   ├── lib/                    # Utilities and helpers
│   │   ├── appwrite.ts        # Appwrite client setup
│   │   ├── navigation.ts      # Navigation config & helpers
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

## 🔗 Navigation Architecture

### Route Structure
- `/` - Tasks page (home)
- `/budget` - Budget management page
- `/auth/login` - Login page
- `/auth/register` - Registration page

### Navigation Configuration
All navigation is configured in `src/lib/navigation.ts`:
- Centralized route definitions
- Navigation item configuration
- Route matching utilities (handles trailing slashes)

### Navigation Components
- **Desktop**: `Sidebar` - Fixed left sidebar with navigation and page actions
- **Mobile**: `BottomNav` - Instagram-style bottom navigation bar
- Both components use the same configuration from `lib/navigation.ts`

## 🔄 Data Flow

### Authentication Flow
1. User lands on any page → `AuthenticatedLayout` checks session via `AuthContext`
2. No session → Show `LoginForm`
3. Successful login → Store session → Show page content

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

#### Collection: `budget` (planned)
- To be defined when budget feature is implemented

## 🎨 UI/UX Principles

1. **Mobile-First Responsive**: Different UIs for mobile/desktop
2. **Minimal Design**: Clean, distraction-free interface
3. **Immediate Feedback**: Optimistic updates for all actions
4. **Keyboard Shortcuts**: 'N' to add task (desktop)
5. **Fixed Layout**: Header stays visible, only content scrolls
6. **Shadcn/ui Only**: No custom CSS components
7. **Consistent Navigation**: Same nav structure across all pages

## 🏛️ Component Architecture

### Layout Components
- `AuthenticatedLayout`: Wraps all authenticated pages, handles:
  - Authentication checking
  - Loading states
  - Common header with user info and logout
  - Navigation (sidebar/bottom nav)
  - Responsive padding for mobile navigation

### Component Organization
- **Grouped by Feature**: Related components are grouped (task/, navigation/, layout/)
- **Barrel Exports**: Each group has an index.ts for cleaner imports
- **Single Responsibility**: Each component has a clear, focused purpose
- **Composition over Inheritance**: Use composition for shared functionality

## 🚀 Key Features

### Implemented
- ✅ Drag & drop task reordering (desktop & mobile)
- ✅ Quick task completion
- ✅ Deadline and time estimation
- ✅ Tag categorization
- ✅ Mobile-optimized bottom sheet
- ✅ Desktop modal with keyboard shortcut
- ✅ Fixed header with scrollable content
- ✅ User authentication
- ✅ Multi-page navigation (Tasks & Budget)
- ✅ Mobile bottom navigation bar
- ✅ Desktop sidebar navigation

### Coming Soon
- 🚧 Budget management features
- 🚧 Expense tracking
- 🚧 Budget categories

## 🔧 Development Guidelines

### Code Organization
1. **Use established patterns**:
   - Components in feature folders
   - Shared layouts in `layout/`
   - Navigation config in `lib/navigation.ts`
2. **Import from barrel exports** when available
3. **Keep components small and focused**

### Adding New Pages
1. Create page in `app/[feature]/page.tsx`
2. Use `AuthenticatedLayout` wrapper
3. Add route to `lib/navigation.ts`
4. Navigation will auto-update

### Adding New Features
1. Create feature folder in `components/`
2. Add barrel export in `index.ts`
3. Use existing hooks and utilities
4. Follow established patterns
5. Update type definitions in `types/`

### Code Style
- TypeScript with strict typing
- Functional components with hooks
- Clear JSDoc comments for complex functions
- Descriptive variable names
- Small, focused components
- Use Shadcn/ui components only - no custom CSS

### State Management
- `AuthContext` for authentication
- `useTaskOperations` for task CRUD
- Local state for UI-only concerns
- No global state management (Redux/Zustand) needed currently

## 🐛 Known Issues & TODOs

### Completed Refactoring ✅
- ✅ Centralized navigation configuration
- ✅ Fixed trailing slash issues in routing
- ✅ Created shared AuthenticatedLayout
- ✅ Organized components by feature
- ✅ Reduced code duplication

### To Clean Up
- [ ] Move remaining components to feature folders
- [ ] Remove unused components (DateSelector.tsx, etc.)
- [ ] Add loading skeletons for better UX

### Future Enhancements
- [ ] Task search/filter functionality
- [ ] Budget tracking implementation
- [ ] Custom tag creation
- [ ] Task categories/projects
- [ ] Recurring tasks
- [ ] Dark mode toggle
- [ ] Export functionality
- [ ] Mobile swipe gestures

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

# Create Appwrite collections (example)
appwrite tables-db create-table --database-id "notejoe" --table-id "budget" --name "Budget"
```

## 📚 For Future LLMs/Developers

### Quick Start Guide
1. **Understand the structure**: Check `lib/navigation.ts` for routes
2. **Use shared layouts**: Wrap pages with `AuthenticatedLayout`
3. **Follow patterns**: Look at existing pages/components for patterns
4. **Use barrel exports**: Import from feature folders when possible
5. **Test responsive**: Always test on mobile and desktop

### Key Patterns to Follow
- **Navigation**: All nav config in `lib/navigation.ts`
- **Authentication**: Handled by `AuthenticatedLayout`
- **Task Operations**: Use `useTaskOperations` hook
- **Components**: Group by feature, export via index.ts
- **Styling**: Shadcn/ui only, no custom CSS

### Common Pitfalls to Avoid
- Don't duplicate auth checking logic
- Don't hardcode routes - use ROUTES constant
- Don't create custom UI components - use Shadcn/ui
- Don't forget mobile responsiveness
- Don't ignore TypeScript types

### Where to Find Things
- **Routes**: `src/lib/navigation.ts`
- **Auth Logic**: `src/contexts/AuthContext.tsx`
- **Task Logic**: `src/hooks/useTaskOperations.ts`
- **Components**: `src/components/[feature]/`
- **Types**: `src/types/`
- **Utilities**: `src/lib/`

## 📊 Architecture Decisions

### Why This Structure?
1. **Feature-based organization**: Easier to find related code
2. **Centralized navigation**: Single source of truth for routes
3. **Shared layouts**: Reduces duplication, ensures consistency
4. **Barrel exports**: Cleaner imports, better encapsulation
5. **TypeScript strict mode**: Catches errors early
6. **Shadcn/ui**: Consistent, accessible, customizable components

### Trade-offs Made
- **Simplicity over scalability**: No complex state management yet
- **Convention over configuration**: Follow Next.js conventions
- **Composition over inheritance**: Use hooks and components
- **Mobile-first**: Better mobile UX, desktop is enhancement
