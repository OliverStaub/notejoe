import { Collection, TaskCollection, CollectionWithChildren } from '@/types/collection';
import { ICollectionRepository } from '../repositories/interfaces/ICollectionRepository';
import { ITaskCollectionRepository } from '../repositories/interfaces/ITaskCollectionRepository';
import { ITaskRepository } from '../repositories/interfaces/ITaskRepository';

export interface CreateCollectionData {
  name: string;
  parent_id?: string;
  color?: string;
  icon?: string;
}

/**
 * Collection Service - Business Logic Layer
 * Contains collection-related business rules and orchestration
 */
export class CollectionService {
  constructor(
    private collectionRepo: ICollectionRepository,
    private taskCollectionRepo: ITaskCollectionRepository,
    private taskRepo?: ITaskRepository
  ) {}

  /**
   * Get all collections for a user as a tree structure
   * Business rule: Organize into parent/child relationships
   */
  async getUserCollections(userId: string): Promise<CollectionWithChildren[]> {
    const collections = await this.collectionRepo.findByUserId(userId);

    // Build tree structure
    const collectionMap = new Map<string, CollectionWithChildren>();
    const rootCollections: CollectionWithChildren[] = [];

    // First pass: create all collections with children array
    collections.forEach(col => {
      collectionMap.set(col.$id, { ...col, children: [] });
    });

    // Second pass: organize into tree
    collections.forEach(col => {
      const collection = collectionMap.get(col.$id)!;
      if (col.parent_id) {
        const parent = collectionMap.get(col.parent_id);
        if (parent) {
          parent.children!.push(collection);
        }
      } else {
        rootCollections.push(collection);
      }
    });

    return rootCollections;
  }

  /**
   * Get backlog collection for a user
   * Business rule: Backlog is the default collection
   */
  async getBacklogCollection(userId: string): Promise<Collection> {
    const backlog = await this.collectionRepo.findSystemCollection(userId, 'backlog');

    if (!backlog) {
      throw new Error('Backlog collection not found. Initialize user collections first.');
    }

    return backlog;
  }

  /**
   * Create a new user collection
   * Business rules:
   * - Only user-created collections can be nested
   * - Calculate next display_order automatically
   * - User collections start at order 10+
   */
  async createCollection(data: CreateCollectionData, userId: string): Promise<Collection> {
    // Validate name
    if (!data.name || data.name.trim().length === 0) {
      throw new Error('Collection name is required');
    }

    // Calculate next display_order
    const maxOrder = await this.collectionRepo.getMaxDisplayOrder(userId);
    const nextOrder = Math.max(maxOrder + 1, 10); // User collections start at 10+

    const collection = await this.collectionRepo.create({
      name: data.name.trim(),
      user_id: userId,
      collection_type: 'user',
      display_order: nextOrder,
      parent_id: data.parent_id,
      color: data.color,
      icon: data.icon,
      is_expanded: true,
    });

    return collection;
  }

  /**
   * Update a collection
   * Business rule: System collections cannot change their collection_key
   */
  async updateCollection(
    collectionId: string,
    updates: Partial<Collection>
  ): Promise<Collection> {
    // Validate name if being updated
    if (updates.name !== undefined && updates.name.trim().length === 0) {
      throw new Error('Collection name cannot be empty');
    }

    // Prevent changing collection_key
    if (updates.collection_key !== undefined) {
      throw new Error('Cannot modify system collection key');
    }

    // Prevent changing collection_type
    if (updates.collection_type !== undefined) {
      throw new Error('Cannot modify collection type');
    }

    return this.collectionRepo.update(collectionId, updates);
  }

  /**
   * Delete a collection
   * Business rules:
   * - Cannot delete system collections
   * - Cannot delete collections with tasks
   * - Cannot delete collections with subcollections
   */
  async deleteCollection(collectionId: string): Promise<void> {
    // Get the collection to check if it's a system collection
    const collection = await this.collectionRepo.findById(collectionId);

    // Prevent deletion of system collections
    if (collection.collection_type === 'system') {
      throw new Error('Cannot delete system collections');
    }

    // Check if collection has tasks
    const taskCount = await this.taskCollectionRepo.countTasksInCollection(collectionId);
    if (taskCount > 0) {
      throw new Error('Cannot delete collection with tasks. Remove all tasks first.');
    }

    // Check if collection has subcollections
    const subcollections = await this.collectionRepo.findByParentId(collectionId);
    if (subcollections.length > 0) {
      throw new Error('Cannot delete collection with subcollections. Delete subcollections first.');
    }

    await this.collectionRepo.delete(collectionId);
  }

  /**
   * Delete a collection with task cleanup options
   * Business rules:
   * - Cannot delete system collections
   * - Cannot delete collections with subcollections
   * - Tasks ONLY in this collection are either moved to Backlog or deleted
   * - Tasks in multiple collections remain in their other collections
   */
  async deleteCollectionWithTasks(
    collectionId: string,
    userId: string,
    moveToBacklog: boolean
  ): Promise<void> {
    // Get the collection to check if it's a system collection
    const collection = await this.collectionRepo.findById(collectionId);

    // Prevent deletion of system collections
    if (collection.collection_type === 'system') {
      throw new Error('Cannot delete system collections');
    }

    // Check if collection has subcollections
    const subcollections = await this.collectionRepo.findByParentId(collectionId);
    if (subcollections.length > 0) {
      throw new Error('Cannot delete collection with subcollections. Delete subcollections first.');
    }

    // Get all tasks in this collection
    const taskCollections = await this.taskCollectionRepo.findByCollectionId(collectionId, userId);
    const taskIds = taskCollections.map(tc => tc.task_id);

    // For each task, check if it's ONLY in this collection
    for (const taskId of taskIds) {
      const taskInCollections = await this.taskCollectionRepo.findByTaskId(taskId, userId);

      // If task is ONLY in this collection
      if (taskInCollections.length === 1) {
        if (moveToBacklog) {
          // Move to Backlog
          const backlogCollection = await this.getBacklogCollection(userId);
          // Remove from current collection
          await this.taskCollectionRepo.delete(taskId, collectionId);
          // Add to Backlog (if not already there)
          try {
            await this.addTaskToCollection(taskId, backlogCollection.$id, userId);
          } catch (err) {
            // Ignore if already in Backlog
            if (err instanceof Error && !err.message.includes('already in this collection')) {
              throw err;
            }
          }
        } else {
          // Delete the task entirely
          if (this.taskRepo) {
            await this.taskRepo.delete(taskId);
            // This will also cascade delete task_collections entries
          }
        }
      } else {
        // Task is in multiple collections, just remove from this collection
        await this.taskCollectionRepo.delete(taskId, collectionId);
      }
    }

    // Delete the collection itself
    await this.collectionRepo.delete(collectionId);
  }

  /**
   * Add a task to a collection
   * Business rules:
   * - Task cannot be added to same collection twice
   * - Calculate next display_order in collection
   */
  async addTaskToCollection(
    taskId: string,
    collectionId: string,
    userId: string
  ): Promise<TaskCollection> {
    // Check if already exists
    const exists = await this.taskCollectionRepo.exists(taskId, collectionId);
    if (exists) {
      throw new Error('Task is already in this collection');
    }

    // Calculate next display_order
    const maxOrder = await this.taskCollectionRepo.getMaxDisplayOrder(collectionId);
    const nextOrder = maxOrder + 1;

    const taskCollection = await this.taskCollectionRepo.create({
      task_id: taskId,
      collection_id: collectionId,
      user_id: userId,
      display_order: nextOrder,
    });

    return taskCollection;
  }

  /**
   * Remove a task from a collection
   */
  async removeTaskFromCollection(
    taskId: string,
    collectionId: string
  ): Promise<void> {
    await this.taskCollectionRepo.delete(taskId, collectionId);
  }

  /**
   * Reorder tasks within a collection
   * Business rule: Update display_order for all tasks in collection
   */
  async reorderTasksInCollection(
    collectionId: string,
    taskIds: string[],
    userId: string
  ): Promise<void> {
    // Get all task-collection relationships
    const taskCollections = await this.taskCollectionRepo.findByCollectionId(
      collectionId,
      userId
    );

    // Create a map for quick lookup
    const tcMap = new Map(taskCollections.map(tc => [tc.task_id, tc]));

    // Update display_order for each task
    const updates = taskIds.map(async (taskId, index) => {
      const tc = tcMap.get(taskId);
      if (tc) {
        await this.taskCollectionRepo.updateDisplayOrder(tc.$id, index);
      }
    });

    await Promise.all(updates);
  }

  /**
   * Get collections that a task belongs to
   */
  async getTaskCollections(taskId: string, userId: string): Promise<string[]> {
    const taskCollections = await this.taskCollectionRepo.findByTaskId(taskId, userId);
    return taskCollections.map(tc => tc.collection_id);
  }

  /**
   * Sync task collections - add to new collections, remove from old ones
   */
  async syncTaskCollections(
    taskId: string,
    newCollectionIds: string[],
    userId: string
  ): Promise<void> {
    // Get current collections
    const currentCollectionIds = await this.getTaskCollections(taskId, userId);

    // Find collections to add (in new but not in current)
    const toAdd = newCollectionIds.filter(id => !currentCollectionIds.includes(id));

    // Find collections to remove (in current but not in new)
    const toRemove = currentCollectionIds.filter(
      id => !newCollectionIds.includes(id)
    );

    // Add to new collections
    for (const collectionId of toAdd) {
      try {
        await this.addTaskToCollection(taskId, collectionId, userId);
      } catch (err) {
        // Ignore if already exists
        if (err instanceof Error && !err.message.includes('already in this collection')) {
          throw err;
        }
      }
    }

    // Remove from old collections
    for (const collectionId of toRemove) {
      await this.removeTaskFromCollection(taskId, collectionId);
    }
  }

  /**
   * Initialize default collections for a new user
   * Business rule: Create 4 system collections (Backlog, This Sprint, Success, Activity)
   * If user already has some collections, only create missing system collections
   */
  async initializeUserCollections(userId: string): Promise<void> {
    // Define all required system collections
    const systemCollections = [
      { key: 'backlog' as const, name: 'Backlog', order: 0 },
      { key: 'this_sprint' as const, name: 'This Sprint', order: 1 },
      { key: 'success' as const, name: 'Success', order: 2 },
      { key: 'activity' as const, name: 'Activity', order: 3 },
    ];

    // Check which system collections already exist
    const createPromises = systemCollections.map(async (col) => {
      const existing = await this.collectionRepo.findSystemCollection(userId, col.key);

      // Only create if doesn't exist
      if (!existing) {
        return this.collectionRepo.create({
          name: col.name,
          user_id: userId,
          collection_type: 'system',
          collection_key: col.key,
          display_order: col.order,
          is_expanded: true,
        });
      }
      return null;
    });

    await Promise.all(createPromises);
  }
}
