# Appwrite CLI - Working Commands Reference

## Project Management

```bash
# List all projects
appwrite projects list

# Set current project (this persists for subsequent commands)
appwrite client --project-id PROJECT_ID

# Check current client configuration
appwrite client --debug

# Reset CLI configuration
appwrite client --reset
```

## Database Commands

```bash
# IMPORTANT: Set project first, then run commands  pwithout --project-id

# Set project
appwrite client --project-id 68d0124000216fb66c82

# Create database
appwrite databases create --database-id "notejoe" --name "notejoe"

# List databases
appwrite databases list

# Create table
appwrite tables-db create-table --database-id "notejoe" --table-id "tasks" --name "Task"

# Create columns
appwrite tables-db create-string-column --database-id "notejoe" --table-id "tasks" --key "title" --size 255 --required
appwrite tables-db create-string-column --database-id "notejoe" --table-id "tasks" --key "description" --size 1000
appwrite tables-db create-integer-column --database-id "notejoe" --table-id "tasks" --key "estimatedTime" --required
appwrite tables-db create-enum-column --database-id "notejoe" --table-id "tasks" --key "state" --elements "new,done" --required
appwrite tables-db create-datetime-column --database-id "notejoe" --table-id "tasks" --key "deadline" --required

# Push schema (uses appwrite.config.json)
appwrite push tables

# Pull schema (updates appwrite.config.json)
appwrite pull tables
```

## Sites Commands

```bash
# Set project first
appwrite client --project-id PROJECT_ID

# Deploy site
appwrite sites deploy --site-id SITE_ID

# List sites
appwrite sites list
```

## Authentication

```bash
# Login
appwrite login

# Check account
appwrite account get

# Logout
appwrite logout
```

## Key Rules:

1. **Always set project first**: `appwrite client --project-id PROJECT_ID`
2. **Then run commands without --project-id**: `appwrite push tables`
3. **Commands remember the project** until you change it
