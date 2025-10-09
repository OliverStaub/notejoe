# Supabase Setup Guide

## Current State

You're running **Supabase locally via Docker**. No production setup yet.

## Local Development

### What's Running
- PostgreSQL database (port 54322)
- Supabase API (port 54321)
- Supabase Studio (port 54323) - http://localhost:54323

### Commands

```bash
# Start local Supabase
npx supabase start

# Stop local Supabase
npx supabase stop

# Reset database (applies all migrations)
npx supabase db reset

# Check status
npx supabase status

# View logs
npx supabase logs
```

### Migrations

Migrations are in `supabase/migrations/` and are automatically applied when you:
- Run `npx supabase db reset`
- Start Supabase for the first time
- Run `npx supabase db push` (for production)

**Creating a new migration:**
```bash
npx supabase migration new my_migration_name
# Edit the generated .sql file
npx supabase db reset  # Apply it locally
```

## Production Setup (To Do)

### 1. Create Supabase Project

1. Go to https://supabase.com
2. Sign up / Sign in
3. Click "New Project"
4. Choose organization and project name
5. Choose region (closest to your users)
6. Choose database password (save it!)
7. Wait for project to be created (~2 minutes)

### 2. Link Your Local Project

```bash
# Login to Supabase
npx supabase login

# Link to your project
npx supabase link --project-ref your-project-ref

# Push migrations to production
npx supabase db push
```

### 3. Get Production Credentials

In your Supabase project dashboard:
- Go to Settings → API
- Copy these values:

```bash
Project URL: https://your-project-ref.supabase.co
anon/public key: eyJhbGc...
```

### 4. Update Environment Variables

Create `.env.production.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-production-anon-key
```

### 5. Deploy to Vercel

1. Push code to GitHub
2. Go to https://vercel.com
3. Import your repository
4. Add environment variables from step 4
5. Deploy!

## Troubleshooting

### View local database in Supabase Studio
http://localhost:54323

### Check what migrations have been applied
```bash
npx supabase migration list
```

### Manually run SQL
```bash
npx supabase db shell
```

### View migration history in database
```bash
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c "SELECT * FROM supabase_migrations.schema_migrations;"
```

## Migration Best Practices

1. **Never edit existing migrations** - create new ones
2. **Test locally first** - run `npx supabase db reset` before pushing
3. **Use `IF NOT EXISTS`** for idempotent migrations
4. **Use `DROP IF EXISTS`** when dropping objects
5. **Always add rollback instructions** in comments

Example:
```sql
-- Migration: Add user preferences
-- Rollback: DROP TABLE IF EXISTS user_preferences;

CREATE TABLE IF NOT EXISTS user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  theme text,
  created_at timestamptz DEFAULT now()
);
```
