# Security Guide

This document outlines the security measures implemented in Notejoe and best practices for maintaining security.

## Overview

Notejoe implements multiple layers of security:

1. **Row Level Security (RLS)** - Database-level access control
2. **Input Validation** - Schema-based validation using Zod
3. **Input Sanitization** - XSS and injection prevention
4. **Authentication** - Supabase Auth with OAuth
5. **Audit Logging** - Optional tracking of sensitive operations

## Row Level Security (RLS)

### What is RLS?

Row Level Security is enabled on all tables in the database. This means:
- Users can only see their own data
- Database queries automatically filter results by user ID
- Even if someone gets direct database access, they can't see other users' data

### RLS Policies

All tables have the following RLS policies:

```sql
-- Users can only view their own records
create policy "Users can view their own {table}"
  on public.{table} for select
  using (auth.uid() = user_id);

-- Users can only insert records for themselves
create policy "Users can insert their own {table}"
  on public.{table} for insert
  with check (auth.uid() = user_id);

-- Users can only update their own records
create policy "Users can update their own {table}"
  on public.{table} for update
  using (auth.uid() = user_id);

-- Users can only delete their own records
create policy "Users can delete their own {table}"
  on public.{table} for delete
  using (auth.uid() = user_id);
```

### Additional RLS Policies

**System Collections Protection:**
```sql
-- System collections (Backlog, This Sprint) cannot be deleted
create policy "System collections cannot be deleted"
  on public.collections for delete
  using (
    auth.uid() = user_id
    and collection_type = 'user'
  );
```

**Cross-Table Validation:**
```sql
-- Tasks can only be added to user's own collections
create policy "Tasks can only be added to user's collections"
  on public.task_collections for insert
  with check (
    exists (
      select 1 from public.collections
      where collections.id = collection_id
      and collections.user_id = auth.uid()
    )
  );
```

### Verifying RLS is Working

You can test RLS policies in Supabase Studio:

1. Go to SQL Editor
2. Run queries with different user contexts
3. Verify data isolation

Example test:
```sql
-- This should only return the current user's tasks
select * from tasks where user_id = auth.uid();
```

## Input Validation

All user inputs are validated using Zod schemas before database operations.

### Validation Schemas

Located in `src/lib/validation/schemas.ts`:

```typescript
import { taskCreateSchema, validateInput } from '@/lib/validation/schemas';

// Validate input
const validatedData = validateInput(taskCreateSchema, userInput);
```

### What Gets Validated

- **String lengths**: Min/max character limits
- **Data types**: String, number, boolean, UUID
- **Formats**: Email, datetime, UUIDs
- **Enums**: Predefined value sets (e.g., task state)
- **Ranges**: Numeric min/max values

### Example Validation

```typescript
// Task validation
const taskCreateSchema = z.object({
  title: sanitizedString({ min: 1, max: 255 }),
  description: sanitizedString({ max: 1000, optional: true }),
  estimated_time: z.number().int().min(1).max(10080),
  state: z.enum(['new', 'done']),
  // ... more fields
});
```

## Input Sanitization

All user inputs are sanitized to prevent XSS and injection attacks.

### Sanitization Functions

Located in `src/lib/security/sanitization.ts`:

#### `sanitizeHtml(input: string)`
Removes HTML tags and dangerous characters:
- Removes `<>` angle brackets
- Removes `javascript:` protocol
- Removes inline event handlers (`onclick`, etc.)
- Removes data URLs

#### `sanitizeTags(tags: string)`
Sanitizes tag strings:
- Splits by comma
- Sanitizes each tag individually
- Limits to 20 tags maximum
- Limits each tag to 50 characters

#### `sanitizeSql(input: string)`
Defense-in-depth SQL sanitization:
- Removes SQL comment markers
- Removes dangerous SQL keywords
- Note: Supabase handles SQL injection, this is an extra layer

### Automatic Sanitization

Sanitization happens automatically in repositories:

```typescript
// In TaskRepository.create()
const sanitizedData = {
  ...data,
  tags: data.tags ? sanitizeTags(data.tags) : undefined,
};

const validatedData = validateInput(taskCreateSchema, sanitizedData);
```

## Authentication & Authorization

### Supabase Auth

- OAuth with Google (email/password also supported)
- JWT-based sessions
- Automatic session management
- Secure password hashing (bcrypt)

### User ID Protection

User IDs are:
- UUIDs (not sequential integers)
- Never exposed in URLs
- Automatically set from `auth.uid()` in database
- Validated on every request via RLS

### Session Security

- HttpOnly cookies (when using SSR)
- Secure flag in production
- SameSite=Lax for CSRF protection
- Token rotation on refresh

## Rate Limiting

Basic rate limiting is implemented in `src/lib/security/sanitization.ts`:

```typescript
import { rateLimiter } from '@/lib/security/sanitization';

// Check if user can perform action
if (!rateLimiter.isAllowed(userId, 10, 60000)) { // 10 attempts per minute
  throw new Error('Rate limit exceeded');
}
```

### Production Rate Limiting

For production, use:
- Vercel's rate limiting
- Supabase's built-in rate limiting
- Or implement Redis-based rate limiting

## Audit Logging (Optional)

An audit log table tracks sensitive operations:

```sql
create table public.audit_log (
  id uuid primary key,
  created_at timestamptz,
  user_id uuid,
  action text,
  table_name text,
  record_id uuid,
  old_data jsonb,
  new_data jsonb
);
```

To enable audit logging for a table, uncomment the trigger in `supabase/migrations/20250108000001_security_enhancements.sql`:

```sql
create trigger audit_tasks
  after insert or update or delete on public.tasks
  for each row execute function public.log_audit();
```

## Content Security Policy (CSP)

A CSP helper is available in `src/lib/security/sanitization.ts`:

```typescript
import { generateCspHeader } from '@/lib/security/sanitization';

// In Next.js middleware or API route
const cspHeader = generateCspHeader();
response.headers.set('Content-Security-Policy', cspHeader);
```

### CSP Configuration

Current CSP allows:
- Scripts from same origin + inline (Next.js requirement)
- Styles from same origin + inline
- Images from same origin, data URLs, and HTTPS
- Connections to same origin and Supabase domains

## Database Encryption

### At Rest

Supabase automatically encrypts data at rest using AES-256.

### In Transit

All connections use TLS 1.2+:
- Database connections
- API requests
- Authentication flows

### Sensitive Data (Optional)

For extra-sensitive data, use Postgres encryption functions:

```sql
-- Encrypt data
insert into sensitive_table (data)
values (pgp_sym_encrypt('secret data', 'encryption-key'));

-- Decrypt data
select pgp_sym_decrypt(data, 'encryption-key') from sensitive_table;
```

**Important**: Store encryption keys in environment variables, never in code.

## Environment Variables

Secure handling of environment variables:

### Local Development (`.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-local-anon-key
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_SECRET=your-google-secret
```

### Production (Vercel)
- Set in Vercel dashboard under Project Settings > Environment Variables
- Never commit `.env.local` or `.env` to git
- Use different values for dev/staging/production

### Key Security

- **Anon Key**: Safe to expose in client code (RLS protects data)
- **Service Role Key**: NEVER expose in client code (bypasses RLS)
- **Google OAuth Secrets**: Server-side only

## Security Checklist

### Before Deployment

- [ ] All tables have RLS enabled
- [ ] RLS policies tested and verified
- [ ] Input validation implemented on all user inputs
- [ ] Sanitization applied to all text fields
- [ ] Environment variables configured correctly
- [ ] HTTPS enabled (automatic on Vercel)
- [ ] Google OAuth redirect URIs configured
- [ ] Service role key kept secret
- [ ] Database backups enabled (automatic in Supabase)
- [ ] Error messages don't leak sensitive info

### Regular Maintenance

- [ ] Review audit logs periodically (if enabled)
- [ ] Update dependencies regularly (`npm audit`)
- [ ] Review and update RLS policies as needed
- [ ] Monitor for suspicious activity in Supabase dashboard
- [ ] Keep Supabase and Vercel platforms updated

## Common Security Mistakes to Avoid

### ❌ DON'T: Use service role key in client code
```typescript
// NEVER DO THIS
const supabase = createClient(url, SERVICE_ROLE_KEY); // Bypasses RLS!
```

### ✅ DO: Use anon key in client code
```typescript
// Correct - RLS will protect data
const supabase = createClient(url, ANON_KEY);
```

### ❌ DON'T: Trust client-provided user IDs
```typescript
// NEVER DO THIS
const userId = request.body.userId; // User can fake this!
await supabase.from('tasks').insert({ user_id: userId, ...data });
```

### ✅ DO: Get user ID from auth session
```typescript
// Correct - get from authenticated session
const { data: { user } } = await supabase.auth.getUser();
await supabase.from('tasks').insert({ user_id: user.id, ...data });
```

### ❌ DON'T: Skip input validation
```typescript
// NEVER DO THIS
await supabase.from('tasks').insert(userInput); // No validation!
```

### ✅ DO: Validate and sanitize all inputs
```typescript
// Correct
const validated = validateInput(taskCreateSchema, userInput);
await supabase.from('tasks').insert(validated);
```

## Reporting Security Issues

If you discover a security vulnerability:

1. **DO NOT** open a public GitHub issue
2. Email the security team directly
3. Include detailed information about the vulnerability
4. Allow time for a fix before public disclosure

## Architecture & Data Flow

### Client-Side Database Access (Current)

The app uses direct client-to-Supabase connections:

```
Browser → Supabase Database (with RLS)
```

**This is secure because:**
- Row Level Security (RLS) enforces data isolation
- Anon key is safe to expose (RLS prevents unauthorized access)
- JWT tokens are verified before every query
- Users cannot bypass RLS even with direct database access

**Data Flow:**
1. User authenticates with Supabase Auth
2. Browser receives JWT token
3. Browser makes direct API calls to Supabase
4. Supabase verifies JWT and applies RLS policies
5. Only user's own data is returned

For more details, see `docs/ARCHITECTURE.md`.

## Additional Resources

- [Supabase Security Docs](https://supabase.com/docs/guides/auth/row-level-security)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security Best Practices](https://nextjs.org/docs/security)
- [Zod Documentation](https://zod.dev/)

## Security Updates

This document will be updated as new security features are added or vulnerabilities are discovered.

Last updated: 2025-01-08
