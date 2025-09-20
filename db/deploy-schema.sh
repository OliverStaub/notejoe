#!/bin/bash

# Deploy Appwrite Database Schema
# This script reads .env values and deploys the database schema
# 
# Security Note: This script temporarily replaces placeholder values 
# in appwrite.config.json with real credentials for deployment,
# then restores placeholders to keep credentials out of git.

set -e  # Exit on any error

echo "🚀 Starting Appwrite schema deployment..."

# Check if .env file exists in parent directory
if [ ! -f "../.env" ]; then
    echo "❌ Error: .env file not found in parent directory"
    exit 1
fi

# Check if appwrite.config.json exists
if [ ! -f "appwrite.config.json" ]; then
    echo "❌ Error: appwrite.config.json file not found"
    exit 1
fi

# Read environment variables from parent .env file
echo "📖 Reading environment variables from ../.env"
export $(grep -v '^#' ../.env | xargs)

# Validate required environment variables
if [ -z "$NEXT_PUBLIC_APPWRITE_PROJECT_ID" ]; then
    echo "❌ Error: NEXT_PUBLIC_APPWRITE_PROJECT_ID not found in .env"
    exit 1
fi

if [ -z "$NEXT_PUBLIC_APPWRITE_ENDPOINT" ]; then
    echo "❌ Error: NEXT_PUBLIC_APPWRITE_ENDPOINT not found in .env"
    exit 1
fi

echo "📋 Using project ID: $NEXT_PUBLIC_APPWRITE_PROJECT_ID"
echo "📋 Using endpoint: $NEXT_PUBLIC_APPWRITE_ENDPOINT"

# Create backup of original config (to keep placeholders in git)
echo "💾 Creating backup of appwrite.config.json (preserves placeholders for git)"
cp appwrite.config.json appwrite.config.json.backup

# Create temporary config file with real values for deployment
echo "🔄 Creating temporary config with real credentials..."
TEMP_CONFIG="appwrite.config.temp.json"

# Replace placeholders with actual values from environment
sed "s/NEXT_PUBLIC_APPWRITE_PROJECT_ID/$NEXT_PUBLIC_APPWRITE_PROJECT_ID/g; s|NEXT_PUBLIC_APPWRITE_ENDPOINT|$NEXT_PUBLIC_APPWRITE_ENDPOINT|g" appwrite.config.json > $TEMP_CONFIG

# Replace original with temp config for deployment
echo "📝 Temporarily replacing config with real values for deployment"
mv $TEMP_CONFIG appwrite.config.json

# Run appwrite push command
echo "🚀 Deploying database schema to Appwrite..."
appwrite push tables --all --force

# Restore original config with placeholders
echo "🔒 Restoring original config with placeholders (keeps credentials out of git)"
mv appwrite.config.json.backup appwrite.config.json

echo "✅ Schema deployment completed successfully!"
echo "🔒 Security: Real credentials were only used temporarily and are now removed"
echo "🎯 You can now test your task table in the Appwrite console"
