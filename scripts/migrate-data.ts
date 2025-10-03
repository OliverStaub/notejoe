/**
 * Migration script to convert old schema to new SQL-compliant schema
 * Run this AFTER pushing the new table structures to Appwrite
 * 
 * Usage: npm run migrate-data
 */

import { Client, Databases, Query, ID } from 'node-appwrite';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: '.env.local' });

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
  .setKey(process.env.APPWRITE_API_KEY!);

const databases = new Databases(client);
const DATABASE_ID = 'notejoe';

async function migrateData() {
  console.log('Starting data migration...');
  
  try {
    // 1. Migrate tasks from old table to new
    console.log('Migrating tasks...');
    try {
      const oldTasks = await databases.listDocuments(DATABASE_ID, 'task', [
        Query.limit(100) // Adjust as needed
      ]);
      
      console.log(`Found ${oldTasks.documents.length} tasks to migrate`);
      
      for (const task of oldTasks.documents) {
        const newTask = {
          title: task.title,
          description: task.description,
          estimated_time: task.estimatedTime,
          deadline: task.deadline,
          tags: task.tags,
          state: task.state,
          user_id: task.userId,
          global_order: task.order || 0
        };
        
        try {
          await databases.createDocument(
            DATABASE_ID,
            'tasks',
            task.$id, // Keep the same ID
            newTask
          );
          console.log(`Migrated task: ${task.title}`);
        } catch (error: unknown) {
          const err = error as { code?: number };
          if (err?.code === 409) {
            console.log(`Task ${task.$id} already exists, skipping...`);
          } else {
            console.error(`Failed to migrate task ${task.$id}:`, error);
          }
        }
      }
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err?.code === 404) {
        console.log('Old task table not found, skipping task migration');
      } else {
        throw error;
      }
    }
    
    // 2. Get all unique users from tasks
    console.log('Finding unique users...');
    const userIds = new Set<string>();
    
    try {
      const newTasks = await databases.listDocuments(DATABASE_ID, 'tasks', [
        Query.limit(100)
      ]);
      newTasks.documents.forEach((task) => {
        userIds.add((task as unknown as { user_id: string }).user_id);
      });
    } catch {
      console.log('No tasks found in new table');
    }

    // Also check old tasks if they exist
    try {
      const oldTasks = await databases.listDocuments(DATABASE_ID, 'task', [
        Query.limit(100)
      ]);
      oldTasks.documents.forEach((task) => {
        userIds.add((task as unknown as { userId: string }).userId);
      });
    } catch {
      // Old table might not exist
    }
    
    console.log(`Found ${userIds.size} unique users`);
    
    // 3. Create default collections for each user
    console.log('Creating default collections for users...');
    
    for (const userId of userIds) {
      // Check if user already has collections
      const existingCollections = await databases.listDocuments(
        DATABASE_ID,
        'collections',
        [
          Query.equal('user_id', userId),
          Query.limit(1)
        ]
      );
      
      if (existingCollections.total > 0) {
        console.log(`User ${userId} already has collections, skipping...`);
        continue;
      }
      
      // Create system collections
      const systemCollections = [
        { key: 'backlog', name: 'Backlog', order: 0 },
        { key: 'today', name: 'Today', order: 1 },
        { key: 'this_sprint', name: 'This Sprint', order: 2 }
      ];
      
      for (const col of systemCollections) {
        try {
          const collection = await databases.createDocument(
            DATABASE_ID,
            'collections',
            ID.unique(),
            {
              name: col.name,
              user_id: userId,
              collection_type: 'system',
              collection_key: col.key,
              display_order: col.order,
              is_expanded: true
            }
          );
          
          console.log(`Created ${col.name} collection for user ${userId}`);
          
          // Add all existing tasks to the Backlog collection
          if (col.key === 'backlog') {
            const userTasks = await databases.listDocuments(
              DATABASE_ID,
              'tasks',
              [
                Query.equal('user_id', userId),
                Query.equal('state', 'new'),
                Query.limit(100)
              ]
            );
            
            for (let i = 0; i < userTasks.documents.length; i++) {
              await databases.createDocument(
                DATABASE_ID,
                'task_collections',
                ID.unique(),
                {
                  task_id: userTasks.documents[i].$id,
                  collection_id: collection.$id,
                  display_order: i,
                  user_id: userId,
                  added_at: new Date().toISOString()
                }
              );
            }
            console.log(`Added ${userTasks.documents.length} tasks to Backlog`);
          }
        } catch (error) {
          console.error(`Failed to create collection for user ${userId}:`, error);
        }
      }
    }
    
    // 4. Migrate categories
    console.log('Migrating categories...');
    try {
      const oldCategories = await databases.listDocuments(DATABASE_ID, 'category', [
        Query.limit(100)
      ]);
      
      console.log(`Found ${oldCategories.documents.length} categories to migrate`);
      
      for (const category of oldCategories.documents) {
        const newCategory = {
          name: category.name,
          type: category.type,
          parent_id: category.parentId,
          user_id: category.userId,
          color: category.color,
          icon: category.icon,
          subcategories: category.subcategories
        };
        
        try {
          await databases.createDocument(
            DATABASE_ID,
            'categories',
            category.$id,
            newCategory
          );
          console.log(`Migrated category: ${category.name}`);
        } catch (error: unknown) {
          const err = error as { code?: number };
          if (err?.code === 409) {
            console.log(`Category ${category.$id} already exists, skipping...`);
          } else {
            console.error(`Failed to migrate category ${category.$id}:`, error);
          }
        }
      }
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err?.code === 404) {
        console.log('Old category table not found, skipping category migration');
      } else {
        throw error;
      }
    }
    
    // 5. Migrate transactions
    console.log('Migrating transactions...');
    try {
      const oldTransactions = await databases.listDocuments(DATABASE_ID, 'transaction', [
        Query.limit(100)
      ]);
      
      console.log(`Found ${oldTransactions.documents.length} transactions to migrate`);
      
      for (const transaction of oldTransactions.documents) {
        const newTransaction = {
          description: transaction.description,
          amount: transaction.amount,
          date: transaction.date,
          type: transaction.type,
          category_id: transaction.category, // This might need mapping
          subcategory: transaction.subcategory,
          is_recurring: transaction.isRecurring,
          merchant: transaction.merchant,
          user_id: transaction.userId,
          statement_id: transaction.statementId,
          excluded: transaction.excluded
        };
        
        try {
          await databases.createDocument(
            DATABASE_ID,
            'transactions',
            transaction.$id,
            newTransaction
          );
          console.log(`Migrated transaction: ${transaction.description}`);
        } catch (error: unknown) {
          const err = error as { code?: number };
          if (err?.code === 409) {
            console.log(`Transaction ${transaction.$id} already exists, skipping...`);
          } else {
            console.error(`Failed to migrate transaction ${transaction.$id}:`, error);
          }
        }
      }
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err?.code === 404) {
        console.log('Old transaction table not found, skipping transaction migration');
      } else {
        throw error;
      }
    }
    
    // 6. Migrate bank statements
    console.log('Migrating bank statements...');
    try {
      const oldStatements = await databases.listDocuments(DATABASE_ID, 'bankStatement', [
        Query.limit(100)
      ]);
      
      console.log(`Found ${oldStatements.documents.length} bank statements to migrate`);
      
      for (const statement of oldStatements.documents) {
        const newStatement = {
          file_name: statement.fileName,
          upload_date: statement.uploadDate,
          start_date: statement.startDate,
          end_date: statement.endDate,
          user_id: statement.userId,
          processed: statement.processed,
          transaction_count: statement.transactionCount
        };
        
        try {
          await databases.createDocument(
            DATABASE_ID,
            'bank_statements',
            statement.$id,
            newStatement
          );
          console.log(`Migrated bank statement: ${statement.fileName}`);
        } catch (error: unknown) {
          const err = error as { code?: number };
          if (err?.code === 409) {
            console.log(`Statement ${statement.$id} already exists, skipping...`);
          } else {
            console.error(`Failed to migrate statement ${statement.$id}:`, error);
          }
        }
      }
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err?.code === 404) {
        console.log('Old bankStatement table not found, skipping bank statement migration');
      } else {
        throw error;
      }
    }
    
    console.log('Migration completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Test the application to ensure everything works');
    console.log('2. Once confirmed, you can delete the old tables from the Appwrite console:');
    console.log('   - task');
    console.log('   - category');
    console.log('   - transaction');
    console.log('   - bankStatement');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

// Run the migration
migrateData().then(() => {
  console.log('Done!');
  process.exit(0);
}).catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
