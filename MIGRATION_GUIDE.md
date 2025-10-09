# Migration Guide: Appwrite to Vercel + Supabase

This guide will help you migrate your Notejoe project from Appwrite to Vercel (hosting) and Supabase (backend).

## Overview

The codebase has been updated to use:
- **Vercel** for hosting (Next.js deployment)
- **Supabase** for database and authentication
- **Supabase CLI** for local development

## Prerequisites

1. Node.js 18+ installed
2. npm or yarn
3. A Supabase account (https://supabase.com)
4. A Vercel account (https://vercel.com)
5. Google OAuth credentials (for authentication)

## Setup Instructions

### 1. Local Development Environment

#### Install Dependencies

```bash
npm install
```

#### Install Supabase CLI

```bash
npm install -g supabase
```

or using Homebrew (macOS):

```bash
brew install supabase/tap/supabase
```

#### Initialize Supabase Locally

```bash
# Start Supabase local development stack
supabase start
```

This will:
- Start a local Postgres database on port 54322
- Start Supabase Studio on http://localhost:54323
- Start the API on http://localhost:54321
- Create the necessary auth and storage services

After running `supabase start`, you'll see output with your local credentials:
- **API URL**: http://localhost:54321
- **Anon Key**: (will be displayed in the output)
- **Service Role Key**: (will be displayed in the output)

#### Run the Initial Migration

```bash
# Apply the database schema migration
supabase db reset
```

This will create all the tables, indexes, and RLS policies defined in `supabase/migrations/20250108000000_initial_schema.sql`.

#### Configure Environment Variables

Create a `.env.local` file in the project root:

```bash
# Copy the example file
cp .env.example .env.local
```

Update `.env.local` with your local Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key-from-supabase-start>

# Google OAuth credentials (get from Google Cloud Console)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_SECRET=your-google-secret
```

#### Start the Development Server

```bash
npm run dev
```

Your app should now be running at http://localhost:3000

### 2. Production Setup

#### Create a Supabase Project

1. Go to https://supabase.com
2. Create a new project
3. Wait for the database to be provisioned
4. Note your project URL and anon key from Project Settings > API

#### Link Your Local Project to Supabase

```bash
# Log in to Supabase
supabase login

# Link your project (you'll be prompted to select your project)
supabase link --project-ref <your-project-ref>
```

#### Push the Database Schema to Production

```bash
# Push migrations to your Supabase project
supabase db push
```

#### Configure Google OAuth in Supabase

1. Go to your Supabase project dashboard
2. Navigate to Authentication > Providers
3. Enable Google provider
4. Add your Google OAuth Client ID and Secret
5. Add authorized redirect URIs:
   - `https://your-project.supabase.co/auth/v1/callback`
   - `https://your-domain.com/auth/success` (your production domain)

#### Deploy to Vercel

1. Install Vercel CLI (optional):

```bash
npm install -g vercel
```

2. Log in to Vercel:

```bash
vercel login
```

3. Deploy the project:

```bash
vercel
```

or use the Vercel dashboard:
- Go to https://vercel.com
- Import your Git repository
- Configure environment variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-production-anon-key
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_SECRET=your-google-secret
```

4. Deploy!

### 3. Setting Up Google OAuth

#### Create Google OAuth Credentials

1. Go to https://console.cloud.google.com
2. Create a new project or select an existing one
3. Go to "APIs & Services" > "Credentials"
4. Click "Create Credentials" > "OAuth 2.0 Client ID"
5. Configure the OAuth consent screen if you haven't already
6. For Application type, select "Web application"
7. Add authorized redirect URIs:
   - Local: `http://localhost:54321/auth/v1/callback`
   - Production: `https://your-project.supabase.co/auth/v1/callback`
8. Copy the Client ID and Client Secret

#### Update Supabase Auth Configuration

For local development, add to `supabase/config.toml`:

```toml
[auth.external.google]
enabled = true
client_id = "env(GOOGLE_CLIENT_ID)"
secret = "env(GOOGLE_SECRET)"
redirect_uri = "http://localhost:54321/auth/v1/callback"
```

For production, configure in the Supabase dashboard under Authentication > Providers > Google.

### 4. Database Management

#### Create a New Migration

When you need to modify the database schema:

```bash
# Create a new migration file
supabase migration new my_schema_change

# Edit the generated file in supabase/migrations/
# Then apply it locally
supabase db reset

# Push to production when ready
supabase db push
```

#### View Local Database

Access Supabase Studio at http://localhost:54323 to:
- Browse tables and data
- Run SQL queries
- Manage authentication users
- View API documentation

### 5. Testing Environment (Optional for CI/CD)

For a separate testing environment:

1. Create another Supabase project for testing
2. Link it in your CI/CD environment
3. Use environment-specific variables:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-test-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-test-anon-key
```

## Database Schema

The database includes the following tables:
- `tasks` - User tasks with global ordering
- `collections` - Task collections (system and user-defined)
- `task_collections` - Many-to-many relationship between tasks and collections
- `successes` - Daily success entries
- `notes` - User notes
- `note_collections` - Many-to-many relationship between notes and collections
- `activities` - Free time activities
- `activity_plans` - Planned activities for specific dates

All tables have Row Level Security (RLS) enabled, ensuring users can only access their own data.

## Key Differences from Appwrite

1. **IDs**: Supabase uses UUIDs by default instead of custom IDs
2. **Auth**: User ID is now `user.id` instead of `user.$id`
3. **Timestamps**: Supabase automatically manages `created_at` and `updated_at` fields
4. **Queries**: Replaced Appwrite's Query builder with Supabase's PostgREST syntax
5. **Permissions**: Row Level Security (RLS) replaces Appwrite's document-level permissions

## Useful Commands

```bash
# Local development
supabase start              # Start local Supabase
supabase stop               # Stop local Supabase
supabase db reset           # Reset local database to latest migration
supabase db diff            # Generate a migration from local changes
supabase migration list     # List all migrations

# Production
supabase db push            # Push migrations to remote
supabase db pull            # Pull remote changes
supabase functions deploy   # Deploy edge functions (if using)

# Development
npm run dev                 # Start Next.js dev server
npm run build               # Build for production
npm run type-check          # Type check
npm run lint                # Lint code
npm test                    # Run tests
```

## Troubleshooting

### Issue: "Invalid API key"
- Check that your `.env.local` file has the correct Supabase URL and anon key
- Make sure you're using the anon key, not the service role key for client-side code

### Issue: "Row Level Security policy violation"
- Ensure you're authenticated before making database queries
- Check that the user_id column matches `auth.uid()` in your queries
- Review RLS policies in `supabase/migrations/20250108000000_initial_schema.sql`

### Issue: Google OAuth not working
- Verify redirect URIs are correctly configured in Google Cloud Console
- Check that Google OAuth is enabled in Supabase Auth settings
- Ensure GOOGLE_CLIENT_ID and GOOGLE_SECRET are set correctly

### Issue: Database connection error
- Make sure Supabase is running locally: `supabase status`
- Check that ports 54321 and 54322 are not in use by other applications
- Try restarting: `supabase stop && supabase start`

## Support

For issues or questions:
- Supabase Docs: https://supabase.com/docs
- Vercel Docs: https://vercel.com/docs
- Next.js Docs: https://nextjs.org/docs
