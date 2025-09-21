#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-require-imports */
const { execSync } = require('child_process');
const fs = require('fs');

// Colors for output
const colors = {
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function getConfigFromGit(ref) {
  try {
    const configContent = execSync(`git show ${ref}:appwrite.config.json`, { encoding: 'utf8' });
    return JSON.parse(configContent);
  } catch (error) {
    if (error.message.includes('does not exist')) {
      log(`⚠️  No appwrite.config.json found in ${ref}, treating as empty config`, 'yellow');
      return { tables: [], tablesDB: [] };
    }
    throw error;
  }
}

function getCurrentConfig() {
  if (!fs.existsSync('appwrite.config.json')) {
    throw new Error('appwrite.config.json not found in current directory');
  }
  return JSON.parse(fs.readFileSync('appwrite.config.json', 'utf8'));
}

function detectUnsafeChanges(oldConfig, newConfig) {
  const unsafeChanges = [];
  const oldTables = new Map((oldConfig.tables || []).map(t => [t.$id, t]));
  const newTables = new Map((newConfig.tables || []).map(t => [t.$id, t]));

  // Check for deleted tables
  for (const [tableId] of oldTables) {
    if (!newTables.has(tableId)) {
      unsafeChanges.push({
        type: 'table_deleted',
        table: tableId,
        description: `Table '${tableId}' was deleted`
      });
    }
  }

  // Check for table changes
  for (const [tableId, newTable] of newTables) {
    const oldTable = oldTables.get(tableId);
    
    if (!oldTable) {
      // New table - safe
      continue;
    }

    // Check for table rename
    if (oldTable.name !== newTable.name) {
      unsafeChanges.push({
        type: 'table_renamed',
        table: tableId,
        description: `Table '${tableId}' renamed from '${oldTable.name}' to '${newTable.name}'`
      });
    }

    // Check column changes
    const oldColumns = new Map((oldTable.columns || []).map(c => [c.key, c]));
    const newColumns = new Map((newTable.columns || []).map(c => [c.key, c]));

    // Check for deleted columns
    for (const [columnKey] of oldColumns) {
      if (!newColumns.has(columnKey)) {
        unsafeChanges.push({
          type: 'column_deleted',
          table: tableId,
          column: columnKey,
          description: `Column '${columnKey}' deleted from table '${tableId}'`
        });
      }
    }

    // Check for column changes
    for (const [columnKey, newColumn] of newColumns) {
      const oldColumn = oldColumns.get(columnKey);
      
      if (!oldColumn) {
        // New column - check if it's required without default
        if (newColumn.required && !newColumn.default) {
          unsafeChanges.push({
            type: 'required_column_added',
            table: tableId,
            column: columnKey,
            description: `Required column '${columnKey}' added to table '${tableId}' without default value`
          });
        }
        continue;
      }

      // Check for type changes
      if (oldColumn.type !== newColumn.type) {
        unsafeChanges.push({
          type: 'column_type_changed',
          table: tableId,
          column: columnKey,
          description: `Column '${columnKey}' type changed from '${oldColumn.type}' to '${newColumn.type}'`
        });
      }

      // Check for size reductions
      if (oldColumn.size && newColumn.size && newColumn.size < oldColumn.size) {
        unsafeChanges.push({
          type: 'column_size_reduced',
          table: tableId,
          column: columnKey,
          description: `Column '${columnKey}' size reduced from ${oldColumn.size} to ${newColumn.size}`
        });
      }

      // Check for required changes
      if (!oldColumn.required && newColumn.required) {
        unsafeChanges.push({
          type: 'column_made_required',
          table: tableId,
          column: columnKey,
          description: `Column '${columnKey}' changed from optional to required`
        });
      }

      // Check for enum value removals
      if (oldColumn.type === 'string' && newColumn.type === 'string' && 
          oldColumn.elements && newColumn.elements) {
        const oldElements = new Set(oldColumn.elements);
        const newElements = new Set(newColumn.elements);
        const removedElements = [...oldElements].filter(e => !newElements.has(e));
        
        if (removedElements.length > 0) {
          unsafeChanges.push({
            type: 'enum_values_removed',
            table: tableId,
            column: columnKey,
            description: `Enum values removed from '${columnKey}': ${removedElements.join(', ')}`
          });
        }
      }
    }
  }

  return unsafeChanges;
}

function getLatestVersion() {
  const migrationsDir = 'migrations';
  if (!fs.existsSync(migrationsDir)) {
    return '1.0.0';
  }

  const migrationFiles = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sh'))
    .map(file => file.replace('.sh', ''))
    .filter(version => /^\d+\.\d+\.\d+$/.test(version))
    .sort((a, b) => {
      const [aMajor, aMinor, aPatch] = a.split('.').map(Number);
      const [bMajor, bMinor, bPatch] = b.split('.').map(Number);
      
      if (aMajor !== bMajor) return bMajor - aMajor;
      if (aMinor !== bMinor) return bMinor - aMinor;
      return bPatch - aPatch;
    });

  return migrationFiles.length > 0 ? migrationFiles[0] : '1.0.0';
}

function getNextVersion(currentVersion, hasUnsafeChanges) {
  const [major, minor, patch] = currentVersion.split('.').map(Number);
  
  if (hasUnsafeChanges) {
    // Increment minor version for unsafe changes requiring migration
    return `${major}.${minor + 1}.0`;
  } else {
    // Increment patch version for safe changes
    return `${major}.${minor}.${patch + 1}`;
  }
}

function main() {
  try {
    log('🔍 Checking for database schema changes...', 'blue');
    
    // Get configs
    const currentConfig = getCurrentConfig();
    const mainConfig = getConfigFromGit('origin/main');
    
    // Detect changes
    const unsafeChanges = detectUnsafeChanges(mainConfig, currentConfig);
    const hasChanges = JSON.stringify(mainConfig.tables || []) !== JSON.stringify(currentConfig.tables || []);
    
    if (!hasChanges) {
      log('✅ No schema changes detected', 'green');
      return;
    }

    // Determine version
    const currentVersion = getLatestVersion();
    const nextVersion = getNextVersion(currentVersion, unsafeChanges.length > 0);
    const migrationFile = `migrations/${nextVersion}.sh`;

    log(`📦 Current version: ${currentVersion}`, 'blue');
    log(`📦 Next version: ${nextVersion}`, 'blue');

    if (unsafeChanges.length > 0) {
      log('\n⚠️  UNSAFE CHANGES DETECTED:', 'yellow');
      unsafeChanges.forEach(change => {
        log(`  - ${change.description}`, 'red');
      });
      log('\n📝 These changes require a manual migration script!', 'yellow');
    } else {
      log('✅ All changes are safe for automatic deployment', 'green');
    }

    // Check if migration file exists
    if (!fs.existsSync(migrationFile)) {
      if (unsafeChanges.length > 0) {
        log(`\n❌ Migration file missing: ${migrationFile}`, 'red');
        log('📝 Create this file with your manual migration steps:', 'yellow');
        log('\nExample content:', 'blue');
        log('#!/bin/bash', 'blue');
        log('set -e', 'blue');
        log('echo "🚀 Starting migration ' + nextVersion + '"', 'blue');
        log('# Add your migration commands here', 'blue');
        log('echo "✅ Migration ' + nextVersion + ' completed"', 'blue');
        
        if (!fs.existsSync('migrations')) {
          fs.mkdirSync('migrations');
        }
        
        // Create empty migration file template
        const template = `#!/bin/bash
set -e

echo "🚀 Starting migration ${nextVersion}"

# TODO: Add your manual migration commands here
# Examples:
# appwrite tables-db create-string-column --database-id "notejoe" --table-id "tasks" --key "new_column" --size 255
# 
# For data migrations, you might need to:
# 1. Add new column
# 2. Copy/transform data from old to new column  
# 3. Remove old column

echo "✅ Migration ${nextVersion} completed"
`;
        fs.writeFileSync(migrationFile, template);
        log(`\n📝 Created template migration file: ${migrationFile}`, 'green');
        process.exit(1);
      } else {
        // Safe changes - create empty migration file
        if (!fs.existsSync('migrations')) {
          fs.mkdirSync('migrations');
        }
        const emptyMigration = `#!/bin/bash
set -e

echo "🚀 Starting migration ${nextVersion}"
echo "✅ No manual migration steps needed - safe schema changes only"
echo "✅ Migration ${nextVersion} completed"
`;
        fs.writeFileSync(migrationFile, emptyMigration);
        log(`\n✅ Created migration file for safe changes: ${migrationFile}`, 'green');
      }
    } else {
      log(`\n✅ Migration file exists: ${migrationFile}`, 'green');
    }
    
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
    process.exit(1);
  }
}

main();
