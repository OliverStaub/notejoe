#!/bin/bash
set -e

echo "🚀 Starting migration 1.1.0"
echo "📝 Renaming table from 'Tasks' to 'Task'"
echo "⚠️  Data loss acceptable for development"

# Update table name from 'Tasks' to 'Task'
echo "📝 Updating table display name..."
appwrite tables-db update-table --database-id "notejoe" --table-id "task" --name "Task"

echo "✅ Migration 1.1.0 completed"
