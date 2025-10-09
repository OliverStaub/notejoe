# Architecture Overview

## Current Architecture: Client-Side Database Access

### How It Works

```
User Browser → Vercel (Next.js SSR/Static) → User Browser → Supabase Database
```

Currently, the app uses **client-side database access**:

1. **Initial Page Load**: Vercel serves the Next.js app (HTML, JS, CSS)
2. **Database Queries**: Client (browser) makes direct API calls to Supabase
3. **Authentication**: Client manages auth tokens from Supabase Auth
4. **Security**: Row Level Security (RLS) on Supabase protects data

### Why This is Secure

Even though the client connects directly to Supabase:

✅ **Row Level Security (RLS)** enforces data isolation at the database level
✅ **Anon Key** is safe to expose (can only execute queries allowed by RLS)
✅ **JWT Tokens** are verified by Supabase before any query
✅ **No bypass possible** - even with direct database access, users can't see others' data

### Current Flow Example

```typescript
// In the browser
const { data } = await supabase
  .from('tasks')
  .select('*');

// Supabase receives:
// 1. The anon key (public, safe to expose)
// 2. User's JWT token (from auth session)
// 3. The query

// Supabase then:
// 1. Verifies the JWT token
// 2. Applies RLS policies (filters by auth.uid())
// 3. Returns only the user's data
```

## Alternative: Server-Side Database Access (Optional)

For extra security or more control, you can proxy database calls through Vercel:

### Server-Side Architecture

```
User Browser → Vercel API Routes → Supabase Database
```

### Benefits of Server-Side

- Hide database structure from client
- Additional validation in API routes
- Rate limiting at API level
- Logging of all database operations
- Keep service role key secret

### Implementation Example

**Create API Route** (`src/app/api/tasks/route.ts`):

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { validateInput, taskCreateSchema } from '@/lib/validation/schemas';

// Server-side Supabase client
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Not exposed to client
);

export async function GET(request: NextRequest) {
  // Get user from session cookie
  const token = request.cookies.get('sb-access-token')?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Verify token and get user
  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Fetch tasks for the authenticated user
  const { data: tasks, error: dbError } = await supabaseAdmin
    .from('tasks')
    .select('*')
    .eq('user_id', user.id);

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ tasks });
}

export async function POST(request: NextRequest) {
  const token = request.cookies.get('sb-access-token')?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Get request body
  const body = await request.json();

  // Validate input on server
  const validatedData = validateInput(taskCreateSchema, {
    ...body,
    user_id: user.id, // Always use authenticated user's ID
  });

  // Insert task
  const { data: task, error: dbError } = await supabaseAdmin
    .from('tasks')
    .insert(validatedData)
    .select()
    .single();

  if (dbError) {
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ task });
}
```

**Update Client Code** (`src/lib/repositories/TaskRepository.ts`):

```typescript
export class TaskRepository implements ITaskRepository {
  async findByUserId(userId: string, state?: 'new' | 'done'): Promise<Task[]> {
    // Call Vercel API route instead of Supabase directly
    const response = await fetch('/api/tasks', {
      method: 'GET',
      credentials: 'include', // Send cookies
    });

    if (!response.ok) {
      throw new Error('Failed to fetch tasks');
    }

    const { tasks } = await response.json();
    return tasks;
  }

  async create(data: CreateTaskData): Promise<Task> {
    const response = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create task');
    }

    const { task } = await response.json();
    return task;
  }
}
```

## Comparison

| Aspect | Client-Side (Current) | Server-Side (Optional) |
|--------|----------------------|------------------------|
| **Setup Complexity** | Simple ✅ | More complex |
| **Performance** | Fast (direct connection) ✅ | Slightly slower (extra hop) |
| **Offline Support** | Possible with Supabase Realtime | Harder to implement |
| **Database Exposure** | Structure visible in network tab | Hidden from client ✅ |
| **Additional Validation** | Client + RLS | Client + Server + RLS ✅ |
| **Rate Limiting** | Supabase level | API route level ✅ |
| **Logging** | Supabase logs only | Custom logging possible ✅ |
| **Security** | Secure (RLS enforced) ✅ | Extra secure ✅✅ |

## Recommendation

### For Notejoe: **Stick with Client-Side** ✅

**Why:**
1. **Row Level Security is robust** - Users literally cannot access other users' data
2. **Simpler architecture** - Easier to maintain
3. **Better performance** - Direct connection to database
4. **Supabase is designed for this** - It's the intended architecture
5. **Input validation + sanitization already implemented** - Extra protection layer

### When to Use Server-Side:

- You need to hide database schema completely
- You're doing complex business logic that shouldn't be exposed
- You need custom rate limiting per endpoint
- You're integrating with third-party APIs that require secrets
- Compliance requires all data access to go through your servers

## Hybrid Approach (Best of Both Worlds)

You can mix both approaches:

```typescript
// Client-side for reads (fast)
const tasks = await supabase.from('tasks').select('*');

// Server-side for sensitive writes (extra validation)
const task = await fetch('/api/tasks', {
  method: 'POST',
  body: JSON.stringify(taskData)
});
```

This gives you:
- Fast reads from client
- Extra validation on writes
- Flexibility to add server-side logic where needed

## Next.js Server Components (Future Option)

With Next.js 15's Server Components, you can also do:

```typescript
// app/tasks/page.tsx (Server Component)
import { createClient } from '@/lib/supabase-server';

export default async function TasksPage() {
  const supabase = createClient(); // Server-side client

  const { data: tasks } = await supabase
    .from('tasks')
    .select('*');

  return <TaskList tasks={tasks} />;
}
```

This runs on the server, so the database query happens server-side during SSR, but client-side navigation still works.

## Current Data Flow Diagram

```
┌─────────────┐
│   Browser   │
│   (Client)  │
└──────┬──────┘
       │
       │ 1. Initial Request (HTML/JS)
       │
       ▼
┌─────────────┐
│   Vercel    │
│  (Next.js)  │
└──────┬──────┘
       │
       │ 2. Returns App
       │
       ▼
┌─────────────┐
│   Browser   │◄────┐
│             │     │
│  ┌────────┐ │     │
│  │ React  │ │     │
│  │  App   │ │     │
│  └───┬────┘ │     │
│      │      │     │
└──────┼──────┘     │
       │            │
       │ 3. Direct Database Calls
       │ (with anon key + JWT)
       │            │
       ▼            │
┌─────────────┐    │
│  Supabase   │    │
│  (Database) │    │
│             │    │
│  ┌────────┐ │    │
│  │  RLS   │─┼────┘ 4. Returns filtered data
│  └────────┘ │      (only user's data)
└─────────────┘
```

## Summary

**Current Setup:**
- ✅ Client connects directly to Supabase
- ✅ Vercel serves the Next.js app
- ✅ RLS ensures data security
- ✅ Input validation & sanitization protect against attacks
- ✅ This is secure and the recommended Supabase architecture

**No changes needed** - your app is following best practices! The direct client-to-Supabase connection is secure because of RLS.
