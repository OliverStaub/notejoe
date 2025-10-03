import { Collection, TaskCollection, CollectionWithChildren } from '@/types/collection';
import { ICollectionRepository } from '../repositories/interfaces/ICollectionRepository';
import { ITaskCollectionRepository } from '../repositories/interfaces/ITaskCollectionRepository';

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
    private taskCollectionRepo: ITaskCollectionRepository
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
   * Business rule: Cannot remove task from Backlog (it's the default)
   */
  async removeTaskFromCollection(
    taskId: string,
    collectionId: string
  ): Promise<void> {
    // Get the collection to check if it's Backlog
    const collection = await this.collectionRepo.findById(collectionId);

    if (collection.collection_key === 'backlog') {
      throw new Error('Cannot remove task from Backlog. Tasks must always be in Backlog.');
    }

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
   * Initialize default collections for a new user
   * Business rule: Create 3 system collections (Backlog, Today, This Sprint)
   */
  async initializeUserCollections(userId: string): Promise<void> {
    // Check if user already has collections
    const hasCollections = await this.collectionRepo.hasCollections(userId);
    if (hasCollections) {
      return; // Already initialized
    }

    // Create system collections
    const systemCollections = [
      { key: 'backlog' as const, name: 'Backlog', order: 0 },
      { key: 'today' as const, name: 'Today', order: 1 },
      { key: 'this_sprint' as const, name: 'This Sprint', order: 2 },
    ];

    const createPromises = systemCollections.map(col =>
      this.collectionRepo.create({
        name: col.name,
        user_id: userId,
        collection_type: 'system',
        collection_key: col.key,
        display_order: col.order,
        is_expanded: true,
      })
    );

    await Promise.all(createPromises);
  }
}
