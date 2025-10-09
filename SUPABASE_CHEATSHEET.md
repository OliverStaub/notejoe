# Supabase CLI Cheatsheet

## Local Development

### Starting & Stopping

```bash
# Start local Supabase (Docker)
npx supabase start

# Stop local Supabase
npx supabase stop

# Restart services
npx supabase restart

# Check what's running
npx supabase status
```

### Database Migrations

```bash
# Create a new migration file
npx supabase migration new my_migration_name

# Apply pending migrations (recommended)
npx supabase migration up

# Reset database (delete everything, reapply all migrations)
npx supabase db reset

# List migrations and their status
npx supabase migration list

# Generate types from database schema
npx supabase gen types typescript --local > src/types/supabase.ts
```

### Database Access

```bash
# Open PostgreSQL shell
npx supabase db shell

# Run SQL from a file
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -f my_query.sql

# Direct connection string
postgresql://postgres:postgres@127.0.0.1:54322/postgres
```

### Viewing Data

```bash
# Open Supabase Studio (visual database UI)
# Go to: http://localhost:54323

# View logs
npx supabase logs

# View specific service logs
npx supabase logs db
npx supabase logs api
```

## Production Setup

### Initial Setup

```bash
# Login to Supabase (one time)
npx supabase login

# Link to your remote project (one time)
npx supabase link --project-ref your-project-ref

# OR link by providing database URL
npx supabase link --db-url postgresql://...
```

### Pushing Changes

```bash
# ⚠️ DANGER: Push migrations to production
npx supabase db push

# See what would be pushed (safe, no changes)
npx supabase db push --dry-run

# Push including seed data
npx supabase db push --include-seed
```

### Pulling from Production

```bash
# Pull remote migrations to local
npx supabase db pull

# Pull and generate types
npx supabase db pull && npx supabase gen types typescript --linked > src/types/supabase.ts
```

## Common Tasks

### Generate TypeScript Types

```bash
# From local database
npx supabase gen types typescript --local > src/types/supabase.ts

# From production (after linking)
npx supabase gen types typescript --linked > src/types/supabase.ts
```

### Create Test Data

```bash
# Create seed file
echo "INSERT INTO tasks (title, user_id) VALUES ('Test task', 'test-uuid');" > supabase/seed.sql

# Apply seed when resetting
npx supabase db reset
```

### Debugging

```bash
# Check migration history in database
npx supabase db shell
# Then run: SELECT * FROM supabase_migrations.schema_migrations;

# View service status
npx supabase status

# View detailed logs
npx supabase logs --level debug
```

## Useful SQL Queries

### Check RLS Policies

```sql
-- List all RLS policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public';
```

### Check Triggers

```sql
-- List all triggers
SELECT trigger_name, event_manipulation, event_object_table, action_statement
FROM information_schema.triggers
WHERE trigger_schema = 'public';
```

### Check User Auth

```sql
-- View auth users
SELECT id, email, created_at, last_sign_in_at
FROM auth.users;

-- Get current authenticated user in a query
SELECT auth.uid();
```

### Check Table Sizes

```sql
-- See table sizes
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## Environment Variables

### Local Development (.env.local)

```bash
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...  # Get from npx supabase status
```

### Production (.env.production.local)

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-prod-anon-key  # From Supabase dashboard
```

## Troubleshooting

### Reset everything locally

```bash
npx supabase stop
npx supabase db reset
npx supabase start
```

### Fix "port already in use"

```bash
# Stop Supabase
npx supabase stop

# Kill processes on Supabase ports
lsof -ti:54321,54322,54323,54324 | xargs kill -9

# Start again
npx supabase start
```

### Database connection refused

```bash
# Check if Docker is running
docker ps

# Restart Supabase
npx supabase restart
```

### Migrations out of sync

```bash
# Local: reset to clean state
npx supabase db reset

# Production: DON'T reset! Create a new migration to fix the issue
```

## Best Practices

✅ **DO:**
- Test migrations locally first with `npx supabase db reset`
- Use `npx supabase db push --dry-run` before pushing to prod
- Generate types after schema changes
- Use RLS policies for all tables
- Create migrations for all schema changes

❌ **DON'T:**
- Don't edit existing migration files
- Don't push to production without testing locally
- Don't bypass RLS in production (SECURITY DEFINER only when necessary)
- Don't store sensitive data in migrations
- Don't use `npx supabase db reset` on production!

## Quick Reference

| Task | Command |
|------|---------|
| Start local DB | `npx supabase start` |
| Create migration | `npx supabase migration new name` |
| Apply migrations locally | `npx supabase migration up` |
| Reset local DB | `npx supabase db reset` |
| Generate types | `npx supabase gen types typescript --local > src/types/supabase.ts` |
| View in browser | http://localhost:54323 |
| Database shell | `npx supabase db shell` |
| Push to prod | `npx supabase db push` (⚠️ CAREFUL!) |
| Dry run | `npx supabase db push --dry-run` |

## Help

```bash
# General help
npx supabase --help

# Help for specific command
npx supabase db --help
npx supabase migration --help
```

## Links

- Local Studio: http://localhost:54323
- Supabase Docs: https://supabase.com/docs
- Supabase Dashboard: https://app.supabase.com
