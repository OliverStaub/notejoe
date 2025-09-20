# Appwrite Schema Deployment

This project uses a hybrid approach for managing Appwrite database schema:

- `appwrite.config.json` stays in git with placeholder values
- Local deployment scripts read `.env` values and deploy schema
- Frontend deployment happens separately via Appwrite Sites

## Setup

1. **Make scripts executable:**
   ```bash
   chmod +x deploy-schema.sh
   chmod +x deploy-schema-noninteractive.sh
   ```

2. **Ensure you're logged into Appwrite CLI:**
   ```bash
   appwrite login
   ```

## Deployment Options

### Option 1: Config File Replacement (Recommended)
```bash
./deploy-schema.sh
```
- Temporarily replaces placeholders in `appwrite.config.json`
- Runs `appwrite push tables`
- Restores original config file

### Option 2: Non-Interactive Mode
```bash
./deploy-schema-noninteractive.sh
```
- Uses CLI flags instead of config file manipulation
- Requires API key for production use

## Current Schema

**Database:** `notejoe`

**Table:** `tasks`
- `title` (string, required) - Task name
- `completed` (boolean, default: false) - Task status

## Testing

After deployment, you can:
1. Check the Appwrite Console to see your database/table
2. Test basic CRUD operations
3. Verify the simple task structure works as expected

## Next Steps

Once basic functionality is confirmed, we can iteratively add:
- More fields to tasks
- Additional tables (notes, goals, etc.)
- Frontend integration
