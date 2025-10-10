import { TaskCollection } from '@/types/collection';

/**
 * Interface for TaskCollection repository
 * Handles many-to-many relationships between tasks and collections
 */
export interface ITaskCollectionRepository {
  /**
   * Find all task-collection relationships for a specific collection
   * @param collectionId - Collection ID
   * @param userId - User ID for security
   */
  findByCollectionId(collectionId: string, userId: string): Promise<TaskCollection[]>;

  /**
   * Find all collections that a task belongs to
   * @param taskId - Task ID
   * @param userId - User ID for security
   */
  findByTaskId(taskId: string, userId: string): Promise<TaskCollection[]>;

  /**
   * Check if a task is already in a collection
   * @param taskId - Task ID
   * @param collectionId - Collection ID
   */
  exists(taskId: string, collectionId: string): Promise<boolean>;

  /**
   * Get the highest display_order in a collection
   * Used to calculate next order when adding tasks
   */
  getMaxDisplayOrder(collectionId: string): Promise<number>;

  /**
   * Count tasks in a collection
   * @param collectionId - Collection ID
   */
  countTasksInCollection(collectionId: string): Promise<number>;

  /**
   * Add a task to a collection
   */
  create(data: {
    task_id: string;
    collection_id: string;
    user_id: string;
    display_order: number;
    added_at?: string;
  }): Promise<TaskCollection>;

  /**
   * Update display_order for a task-collection relationship
   */
  updateDisplayOrder(taskCollectionId: string, displayOrder: number): Promise<TaskCollection>;

  /**
   * Remove a task from a collection
   * @param taskId - Task ID
   * @param collectionId - Collection ID
   */
  delete(taskId: string, collectionId: string): Promise<void>;

  /**
   * Delete all task-collection relationships for a task
   * Used when deleting a task
   */
  deleteByTaskId(taskId: string): Promise<void>;

  /**
   * Delete all task-collection relationships for a collection
   * Used when deleting a collection
   */
  deleteByCollectionId(collectionId: string): Promise<void>;
}
