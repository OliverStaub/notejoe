# notejoe - CLI Setup Guide

## 🚀 Quick Setup via CLI

### 1. Create Development Project
```bash
# Create a separate dev project
appwrite projects create \
  --project-id "notejoe-dev" \
  --name "notejoe-dev"

# Switch to dev project for setup
appwrite client --project-id notejoe-dev

# Create database and tables in dev
appwrite databases create \
  --database-id "notejoe" \
  --name "notejoe"

# Push your current schema to dev project
appwrite push tables --project-id notejoe-dev
```

### 2. Fix Security Permissions (IMPORTANT!)
```bash
# Update production permissions to be user-specific
appwrite client --project-id 68cc06b0001b7d5f8bd2

# Update table permissions for security
appwrite databases update-table \
  --database-id "notejoe" \
  --table-id "tasks" \
  --permissions 'read("users")' 'create("users")' 'update("users")' 'delete("users")'

# Do the same for dev project
appwrite client --project-id notejoe-dev
appwrite databases update-table \
  --database-id "notejoe" \
  --table-id "tasks" \
  --permissions 'read("users")' 'create("users")' 'update("users")' 'delete("users")'
```

## 🔐 Google OAuth Setup

### Option 1: Via Appwrite Console (Easier)
1. Go to [Appwrite Console](https://cloud.appwrite.io) → Your Project → Auth → Settings
2. Find "Google" in OAuth providers list
3. Enable Google OAuth
4. Get credentials from [Google Cloud Console](https://console.cloud.google.com):
   - Create new project or use existing
   - Enable "Google+ API"
   - Create OAuth 2.0 credentials
   - Add redirect URI: `https://fra.cloud.appwrite.io/v1/account/sessions/oauth2/callback/google/68cc06b0001b7d5f8bd2`
5. Copy Client ID and Client Secret to Appwrite

### Option 2: Via CLI (Advanced)
```bash
# Enable Google OAuth (you'll still need to set up credentials in console)
appwrite projects update-oauth \
  --project-id 68cc06b0001b7d5f8bd2 \
  --provider google \
  --enabled true
```

## 🧪 Test Authentication

1. **Start development server:**
```bash
npm run dev
```

2. **Test the flow:**
   - Go to http://localhost:3000
   - Click "Continue with Google"
   - Complete Google login
   - Should redirect back and show your tasks

3. **Verify security:**
   - Tasks should be user-specific (no more "any" permissions!)
   - Other users can't see your tasks

## 📱 Environment Setup

### Development Environment
```bash
# .env.local
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=notejoe-dev
```

### Production Environment
```bash
# Production uses main project ID
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=68cc06b0001b7d5f8bd2
```

## 🚀 GitHub Actions Setup (After Testing)

Add these secrets to GitHub (Settings → Secrets):
```
APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1
APPWRITE_EMAIL=your-appwrite-email
APPWRITE_PASSWORD=your-appwrite-password
APPWRITE_PROD_PROJECT_ID=68cc06b0001b7d5f8bd2
APPWRITE_DEV_PROJECT_ID=notejoe-dev
```

## ⚡ Quick Start Commands

```bash
# 1. Fix permissions first (CRITICAL!)
appwrite databases update-table \
  --database-id "notejoe" \
  --table-id "tasks" \
  --permissions 'read("users")' 'create("users")' 'update("users")' 'delete("users")'

# 2. Set up Google OAuth in console (easier than CLI)
# Go to: https://cloud.appwrite.io → Auth → Settings → Google

# 3. Test locally
npm run dev

# 4. Deploy when ready
git add .
git commit -m "Add authentication"
git push origin main
```

## 🔒 Security Checklist

- ✅ Updated permissions from "any" to "users" 
- ✅ Google OAuth configured
- ✅ Environment variables set
- ✅ Auth flow tested
- ✅ GitHub secrets configured

---

**Priority: Fix permissions first!** The "any" permissions are a security risk.
