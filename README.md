# notejoe - CLI Commands

## 🛡️ APPWRITE BUILT-IN PROTECTION

**Best Practice: Use separate API keys with different permissions:**

### 1. Create API Keys in Appwrite Console

**DEV Project** (`68d0124000216fb66c82`):
- API Key Name: "Development - Full Access"
- Scopes: ✅ All (databases.write, databases.read, etc.)

**PROD Project** (`68cc06b0001b7d5f8bd2`):
- API Key 1: "Production - Read Only"
  - Scopes: ✅ databases.read ❌ databases.write
- API Key 2: "Production - Deploy Only"
  - Scopes: ✅ databases.write, databases.read (for deployments only)

### 2. Set Environment Variables
```bash
# Add to your ~/.zshrc or ~/.bashrc
export APPWRITE_DEV_API_KEY="your_dev_key_here"
export APPWRITE_PROD_READ_KEY="your_prod_read_key_here"  
export APPWRITE_PROD_DEPLOY_KEY="your_prod_deploy_key_here"
```

### 3. Team Roles (Organization Level)
- Invite yourself as **Editor** role for daily work
- **Editor** role CANNOT alter tables/databases (built-in protection!)
- Keep **Owner** role for production schema changes only

## 🛡️ SAFETY SCRIPT

**Always check which project you're in before running commands:**
```bash
# Check current project (ALWAYS RUN THIS FIRST)
appwrite client --debug

# Or use the safety script
./scripts/safe-appwrite.sh status
```

**Use the safety script instead of raw commands:**
```bash
# Make executable first
chmod +x scripts/safe-appwrite.sh

# Switch safely
./scripts/safe-appwrite.sh dev          # Switch to dev (full access)
./scripts/safe-appwrite.sh prod         # Switch to prod (READ-ONLY)
./scripts/safe-appwrite.sh prod-deploy  # Switch to prod (WRITE access, dangerous!)
./scripts/safe-appwrite.sh push         # Push with safety checks
```

## Project Management

```bash
# Login to Appwrite
appwrite login

# Check which project you're currently connected to
appwrite client --debug

# Check which user is logged in
appwrite whoami

# Switch to DEV project
appwrite client --project-id 68d0124000216fb66c82

# Switch to PROD project  
appwrite client --project-id 68cc06b0001b7d5f8bd2

# List all your projects
appwrite projects list

# Reset CLI configuration if needed
appwrite client --reset
```

## Database Work

**Always set your project first, then run database commands:**

```bash
# Set project first
appwrite client --project-id 68d0124000216fb66c82

# Create database
appwrite databases create --database-id "notejoe" --name "notejoe"

# Create table
appwrite tables-db create-table --database-id "notejoe" --table-id "task" --name "Task"

# Create columns
appwrite tables-db create-string-column --database-id "notejoe" --table-id "task" --key "title" --size 255 --required
appwrite tables-db create-string-column --database-id "notejoe" --table-id "task" --key "description" --size 1000
appwrite tables-db create-integer-column --database-id "notejoe" --table-id "task" --key "estimatedTime" --required
appwrite tables-db create-enum-column --database-id "notejoe" --table-id "task" --key "state" --elements "new,done" --required
appwrite tables-db create-datetime-column --database-id "notejoe" --table-id "task" --key "deadline" --required

# Sync schema changes
appwrite push tables    # Deploy local config to Appwrite
appwrite pull tables    # Get latest from Appwrite to local config
```

## Development Commands

### Linting & Type Checking

```bash
# Quick type check (fastest way to catch TypeScript errors)
npm run type-check

# Check for ESLint errors (same as build process)
npm run lint

# Automatically fix fixable ESLint errors
npm run lint:fix

# Run both type checking and linting
npm run check-all

# Full build check (most comprehensive, same as remote build)
npm run build
```

### Database Migrations

```bash
# Check if migration is needed
npm run check-migration
```

### Development Server

```bash
# Run development server
npm run dev

# Build for production
npm run build
```

## Project IDs
- **DEV**: `68d0124000216fb66c82`
- **PROD**: `68cc06b0001b7d5f8bd2`
