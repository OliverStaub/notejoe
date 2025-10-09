# Database Workflow Guide

This guide explains how the database works locally, in CI, and in production.

## 🔑 Supabase Keys Explained

### Local Development Key (Anon Key)

The anon key you see hardcoded in CI workflows is **NOT a secret**:

```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0
```

**This is the standard Supabase local development key that:**
- ✅ Is the same for everyone using `npx supabase start`
- ✅ Is safe to commit to Git
- ✅ Only works for local development (127.0.0.1:54321)
- ✅ Is documented in official Supabase docs
- ✅ Never works against production databases

**Your production key is different and should be kept secret!**

To verify your local key matches:
```bash
npx supabase status | grep "anon key"
```

## 📁 Where to Define Seed Data

### Location
**File**: `supabase/seed.sql`

This file is automatically run by Supabase when you:
- Run `npx supabase db reset`
- Run `npm run db:seed`
- Start Supabase for the first time (if configured)

### How to Edit Seed Data

Edit `supabase/seed.sql`:

```sql
-- Add your test data here
INSERT INTO public.tasks (user_id, title, description, estimated_time, state, deadline, global_order)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'My custom task',
  'Task description',
  60,
  'new',
  now() + interval '7 days',
  100
);
```

Then reload:
```bash
npm run db:seed  # Just seed data
# OR
npm run db:reset # Drop everything and reseed
```

### Seed Data Configuration

Configured in `supabase/config.toml`:
```toml
[db]
seed_paths = ["./seed.sql"]
```

This tells Supabase to automatically run `seed.sql` after migrations.

## 🔄 Migration Workflow

### When Are Migrations Applied?

#### Locally

Migrations are applied:

1. **First time starting Supabase**
   ```bash
   npx supabase start  # Applies all migrations + seeds
   ```

2. **When you reset the database**
   ```bash
   npm run db:reset    # Drops DB, reapplies all migrations + seeds
   ```

3. **When you manually run them**
   ```bash
   npx supabase migration up  # Apply new migrations only
   ```

**Migrations are NOT applied:**
- ❌ After every build
- ❌ When you run `npm run dev`
- ❌ When you run tests (unless you explicitly reset)

### Migration Files Location

**Directory**: `supabase/migrations/`

Files are named with timestamps:
```
supabase/migrations/
├── 20250108000000_initial_schema.sql
├── 20250108000001_security_enhancements.sql
└── 20250109000000_auto_initialize_collections.sql
```

### Creating a New Migration

```bash
# Create new migration file
npx supabase migration new add_new_feature

# Edit the file in supabase/migrations/
# Then apply it locally
npx supabase db reset
```

### Typical Development Flow

```bash
# 1. Start working
npx supabase start

# 2. Make code changes
# (migrations are still applied from before)

# 3. Need to change schema?
npx supabase migration new my_change

# 4. Edit the SQL file, then reset
npm run db:reset

# 5. Test your changes
npm run test:e2e:fresh

# 6. Commit migration file
git add supabase/migrations/
git commit -m "Add new migration"
```

## 🏗️ Local vs Cloud Database in CI/CD

### Why Use Local DB in CI? (✅ Best Practice)

**We use local Supabase in CI because:**

#### ✅ Advantages

1. **Isolation** - Each CI run gets its own database
   - No test conflicts between different PR builds
   - No state pollution from previous runs
   - Truly parallel testing

2. **Speed** - No network latency
   - ~10ms localhost vs ~100-300ms cloud
   - Faster test execution
   - Faster CI feedback

3. **Cost** - Free
   - No cloud database charges
   - No need for test database tiers
   - Unlimited CI runs

4. **Reliability** - No external dependencies
   - Works even if Supabase cloud is down
   - No network failures
   - No rate limiting

5. **Consistency** - Identical to local dev
   - Same setup locally and in CI
   - "Works on my machine" actually works in CI too
   - Same seed data everywhere

6. **Security** - No credentials needed
   - No production database access from CI
   - No test data in production systems
   - No secrets management complexity

7. **Simplicity** - Easy to debug
   - CI logs show everything
   - Can reproduce locally exactly
   - No "test database" environment to maintain

#### ❌ Disadvantages of Cloud Test DB

Using a cloud test database would cause:

- ❌ Tests from different PRs interfere with each other
- ❌ Need to manage test database credentials
- ❌ Need to clean up data between runs
- ❌ Network latency slows down tests
- ❌ Additional cost
- ❌ Can't run tests offline
- ❌ Harder to reproduce CI issues locally

### Industry Standard

**Local testing in CI is the industry standard:**

- ✅ Recommended by Supabase themselves
- ✅ Used by GitHub Actions examples
- ✅ Common in modern CI/CD (Docker Compose, etc.)
- ✅ Similar to how you'd test with PostgreSQL, MySQL, Redis, etc.

### Architecture Overview

```
┌─────────────────────────────────────────┐
│           GitHub Actions CI              │
│                                          │
│  ┌────────────┐      ┌──────────────┐  │
│  │   Tests    │─────▶│  Supabase    │  │
│  │            │      │  (Docker)     │  │
│  │ Playwright │      │              │  │
│  │   Vitest   │      │ PostgreSQL   │  │
│  └────────────┘      │ Auth         │  │
│                      │ Storage      │  │
│                      └──────────────┘  │
│                                          │
│  After tests: Everything destroyed      │
└─────────────────────────────────────────┘
```

**Each CI run is completely isolated!**

## 🚀 Production Database Workflow

Production is different - we use the cloud database:

### On Push to `main` Branch

1. **Check for new migrations** (automatically)
2. **If found:**
   - Link to production Supabase
   - Run `supabase db push --dry-run` (safety check)
   - Apply migrations to **production**
3. **Frontend deployment** (Vercel handles automatically)

### Production Migrations

```bash
# GitHub Actions runs these (when merging to main)
supabase link --project-ref YOUR_REF
supabase db push  # Applies new migrations to production
```

**Important**:
- ✅ Only runs on `main` branch
- ✅ Only applies new migrations (not seed data!)
- ✅ Never drops existing data
- ✅ Requires `SUPABASE_ACCESS_TOKEN` and `SUPABASE_PROJECT_REF` secrets

## 📊 Summary Table

| Environment | Database Location | When Migrations Run | Seed Data | Anon Key |
|------------|------------------|-------------------|-----------|----------|
| **Local Dev** | Docker (localhost) | `supabase start`, `db:reset` | ✅ Yes | Standard local key |
| **CI/CD** | Docker (localhost) | Every CI run | ✅ Yes | Standard local key |
| **Production** | Supabase Cloud | On merge to `main` | ❌ No | Production key (secret) |

## 🔍 How to Check What's Happening

### Locally

```bash
# Check if Supabase is running
npx supabase status

# Check migrations applied
npx supabase migration list

# Check seed data
# Login and query the database
```

### In CI

Check the GitHub Actions logs:
1. Go to Actions tab
2. Click on a workflow run
3. Look at "Start Supabase local" step
4. See all migrations applied
5. See seed data loaded

## 🎯 Best Practices

### ✅ DO

- Run local Supabase for development and CI
- Use seed data for consistent test data
- Reset database when migrations change
- Test migrations locally before committing
- Use the standard local anon key for CI
- Keep production credentials secret

### ❌ DON'T

- Don't use cloud test databases in CI (unless required)
- Don't commit production credentials
- Don't run migrations manually in production
- Don't forget to reset DB after schema changes
- Don't seed data in production (only migrations)

## 🆘 Troubleshooting

### "Migrations not applying"

```bash
# Force reset
npm run db:reset
```

### "Seed data not loading"

```bash
# Check config
cat supabase/config.toml | grep seed_paths

# Manually seed
npm run db:seed
```

### "Tests failing in CI but working locally"

- Check GitHub Actions logs for migration errors
- Ensure seed data is committed to Git
- Verify CI is using local Supabase

### "Can't connect to database"

```bash
# Check status
npx supabase status

# Restart
npx supabase stop
npx supabase start
```

## 📚 Additional Resources

- [Supabase Local Development Docs](https://supabase.com/docs/guides/cli/local-development)
- [Supabase CI/CD Guide](https://supabase.com/docs/guides/cli/managing-environments)
- [Docker in GitHub Actions](https://docs.github.com/en/actions/using-containerized-services/about-service-containers)
