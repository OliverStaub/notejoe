# GitHub Actions Setup Guide

This guide walks you through setting up the required secrets for GitHub Actions workflows.

## Required GitHub Secrets

Go to your GitHub repo: **Settings → Secrets and variables → Actions → New repository secret**

⚠️ **Note**: The CI workflow uses a hardcoded local development anon key. This is **intentional and safe** - it's the standard Supabase local dev key that only works on localhost. See [Database Workflow Guide](./DATABASE_WORKFLOW.md#-supabase-keys-explained) for details.

### 1. SUPABASE_ACCESS_TOKEN

**How to get it:**
1. Go to https://supabase.com/dashboard/account/tokens
2. Click "Generate new token"
3. Give it a name (e.g., "GitHub Actions")
4. Copy the token
5. Add to GitHub as `SUPABASE_ACCESS_TOKEN`

⚠️ **Important**: Save this token somewhere safe - you can only see it once!

### 2. SUPABASE_PROJECT_REF

**How to get it:**
1. Go to your Supabase project dashboard
2. Click "Settings" (gear icon in sidebar)
3. Go to "General" tab
4. Look for "Reference ID" - it's a string like `abcdefghijklmnop`
5. Copy it
6. Add to GitHub as `SUPABASE_PROJECT_REF`

Alternatively, it's in your production Supabase URL:
```
https://[PROJECT_REF].supabase.co
         ^^^^^^^^^^^
         This is your project ref
```

### 3. CLAUDE_API_KEY (Optional - for security scanning)

**Requirements:**
- Claude Max subscription (or pay-as-you-go API account)
- Available at https://console.anthropic.com/

**How to get it:**
1. Go to https://console.anthropic.com/settings/keys
2. Create a new API key
3. Copy the key
4. Add to GitHub as `CLAUDE_API_KEY`

**If you don't have this:**
- The security review workflow will fail
- You can delete `.github/workflows/security.yml` if you don't want security scanning

### 4. Environment Variables for Build (Optional)

If your build needs production Supabase credentials:

**NEXT_PUBLIC_SUPABASE_URL**
- Your production Supabase URL: `https://[PROJECT_REF].supabase.co`

**NEXT_PUBLIC_SUPABASE_ANON_KEY**
- Go to Project Settings → API
- Copy the "anon/public" key

## Workflow Behavior

### CI Workflow (`.github/workflows/ci.yml`)
- **Triggers**: Push/PR to `main` or `develop`
- **Runs**: Type check, lint, tests, build, Playwright E2E tests
- **No secrets required** (uses local dev environment)

### Security Review (`.github/workflows/security.yml`)
- **Triggers**: Pull requests to `main` or `develop`
- **Requires**: `CLAUDE_API_KEY`
- **Posts**: Security findings as PR comments

### Production Deploy (`.github/workflows/deploy-production.yml`)
- **Triggers**: Push to `main` branch
- **Requires**: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_REF`
- **Runs**: Automatically applies migrations if detected
- **Frontend**: Vercel deploys automatically (no action needed)

## Testing the Setup

1. **Test CI**: Create a PR to `develop` - CI should run
2. **Test Security**: Create a PR to `main` - security scan should run (if configured)
3. **Test Deploy**: Merge to `main` - migrations should run automatically

## Troubleshooting

### "Error: SUPABASE_ACCESS_TOKEN not found"
- Make sure you added the secret in GitHub Settings → Secrets → Actions
- Secret names are case-sensitive

### "Error: Invalid project ref"
- Double-check the project ref from your Supabase dashboard
- It should be exactly as shown (no extra spaces or characters)

### Security workflow fails with "Unauthorized"
- Check that your `CLAUDE_API_KEY` is valid
- Ensure your account has API access (Max subscription or API Console)

### Migrations fail
- Check Supabase CLI output in the workflow logs
- Verify your migration files are valid SQL
- Test locally first: `npx supabase db push --dry-run`

## Disabling Workflows

If you want to disable a workflow temporarily:
1. Go to `.github/workflows/[workflow-name].yml`
2. Comment out the entire file or delete it
3. Commit and push

## Security Best Practices

1. ✅ Never commit secrets to your repository
2. ✅ Use GitHub Secrets for all sensitive data
3. ✅ Rotate tokens periodically
4. ✅ Use the principle of least privilege (tokens with minimal required permissions)
5. ✅ Review all workflow runs in the Actions tab
