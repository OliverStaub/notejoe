import { Collection } from '@/types/collection';

/**
 * Interface for Collection repository
 * Handles all database operations for collections
 */
export interface ICollectionRepository {
  /**
   * Find a collection by its ID
   */
  findById(collectionId: string): Promise<Collection>;

  /**
   * Find all collections for a specific user
   * @param userId - User ID
   */
  findByUserId(userId: string): Promise<Collection[]>;

  /**
   * Find a system collection by its key
   * @param userId - User ID
   * @param key - Collection key ('backlog' | 'this_sprint' | 'success' | 'activity')
   */
  findSystemCollection(userId: string, key: 'backlog' | 'this_sprint' | 'success' | 'activity'): Promise<Collection | null>;

  /**
   * Find subcollections of a parent collection
   * @param parentId - Parent collection ID
   */
  findByParentId(parentId: string): Promise<Collection[]>;

  /**
   * Get the highest display_order value for a user
   * Used to calculate next order when creating collections
   */
  getMaxDisplayOrder(userId: string): Promise<number>;

  /**
   * Check if a user already has collections
   * Used during initialization
   */
  hasCollections(userId: string): Promise<boolean>;

  /**
   * Create a new collection
   */
  create(data: {
    name: string;
    user_id: string;
    collection_type: 'system' | 'user';
    collection_key?: 'backlog' | 'this_sprint' | 'success' | 'activity';
    display_order: number;
    parent_id?: string;
    color?: string;
    icon?: string;
    is_expanded: boolean;
  }): Promise<Collection>;

  /**
   * Update an existing collection
   */
  update(collectionId: string, updates: Partial<Collection>): Promise<Collection>;

  /**
   * Delete a collection
   */
  delete(collectionId: string): Promise<void>;
}
