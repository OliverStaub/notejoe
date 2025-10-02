import { useState, useCallback } from 'react';
import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { Collection, TaskCollection, CollectionWithChildren } from '@/types/collection';
import { useAuth } from '@/contexts/AuthContext';
import { Query, ID } from 'appwrite';

interface CreateCollectionData {
  name: string;
  parent_id?: string;
  color?: string;
  icon?: string;
}

export function useCollections() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  /**
   * Fetch all collections for the current user
   */
  const fetchCollections = useCallback(async (): Promise<CollectionWithChildren[]> => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      const response = await databases.listDocuments(
        DATABASE_ID,
        TABLES.COLLECTIONS,
        [
          Query.equal('user_id', user.$id),
          Query.orderAsc('display_order')
        ]
      );
      
      const collections = response.documents as unknown as Collection[];
      
      // Organize collections into tree structure
      const collectionMap = new Map<string, CollectionWithChildren>();
      const rootCollections: CollectionWithChildren[] = [];
      
      // First pass: create all collections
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
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch collections';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * Create a new collection
   */
  const createCollection = useCallback(async (data: CreateCollectionData): Promise<Collection> => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Get the next display order
      const existingCollections = await databases.listDocuments(
        DATABASE_ID,
        TABLES.COLLECTIONS,
        [
          Query.equal('user_id', user.$id),
          Query.orderDesc('display_order'),
          Query.limit(1)
        ]
      );
      
      const nextOrder = existingCollections.documents.length > 0 
        ? ((existingCollections.documents[0] as unknown as Collection).display_order || 0) + 1 
        : 10; // Start user collections after system collections
      
      const response = await databases.createDocument(
        DATABASE_ID,
        TABLES.COLLECTIONS,
        ID.unique(),
        {
          ...data,
          user_id: user.$id,
          collection_type: 'user',
          display_order: nextOrder,
          is_expanded: true
        }
      );
      
      return response as unknown as Collection;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * Update a collection
   */
  const updateCollection = useCallback(async (
    collectionId: string, 
    updates: Partial<Collection>
  ): Promise<Collection> => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await databases.updateDocument(
        DATABASE_ID,
        TABLES.COLLECTIONS,
        collectionId,
        updates
      );
      
      return response as unknown as Collection;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Delete a collection (only if it's empty and user-created)
   */
  const deleteCollection = useCallback(async (collectionId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if collection has tasks
      const tasks = await databases.listDocuments(
        DATABASE_ID,
        TABLES.TASK_COLLECTIONS,
        [
          Query.equal('collection_id', collectionId),
          Query.limit(1)
        ]
      );
      
      if (tasks.total > 0) {
        throw new Error('Cannot delete collection with tasks');
      }
      
      // Check if collection has subcollections
      const subcollections = await databases.listDocuments(
        DATABASE_ID,
        TABLES.COLLECTIONS,
        [
          Query.equal('parent_id', collectionId),
          Query.limit(1)
        ]
      );
      
      if (subcollections.total > 0) {
        throw new Error('Cannot delete collection with subcollections');
      }
      
      await databases.deleteDocument(
        DATABASE_ID,
        TABLES.COLLECTIONS,
        collectionId
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Add a task to a collection
   */
  const addTaskToCollection = useCallback(async (
    taskId: string,
    collectionId: string
  ): Promise<TaskCollection> => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Check if task is already in collection
      const existing = await databases.listDocuments(
        DATABASE_ID,
        TABLES.TASK_COLLECTIONS,
        [
          Query.equal('task_id', taskId),
          Query.equal('collection_id', collectionId),
          Query.limit(1)
        ]
      );
      
      if (existing.total > 0) {
        throw new Error('Task already in collection');
      }
      
      // Get the next display order in this collection
      const collectionTasks = await databases.listDocuments(
        DATABASE_ID,
        TABLES.TASK_COLLECTIONS,
        [
          Query.equal('collection_id', collectionId),
          Query.orderDesc('display_order'),
          Query.limit(1)
        ]
      );
      
      const nextOrder = collectionTasks.documents.length > 0 
        ? ((collectionTasks.documents[0] as unknown as TaskCollection).display_order || 0) + 1 
        : 0;
      
      const response = await databases.createDocument(
        DATABASE_ID,
        TABLES.TASK_COLLECTIONS,
        ID.unique(),
        {
          task_id: taskId,
          collection_id: collectionId,
          display_order: nextOrder,
          user_id: user.$id,
          added_at: new Date().toISOString()
        }
      );
      
      return response as unknown as TaskCollection;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add task to collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user]);

  /**
   * Remove a task from a collection
   */
  const removeTaskFromCollection = useCallback(async (
    taskId: string,
    collectionId: string
  ): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      // Find the task-collection relationship
      const taskCollections = await databases.listDocuments(
        DATABASE_ID,
        TABLES.TASK_COLLECTIONS,
        [
          Query.equal('task_id', taskId),
          Query.equal('collection_id', collectionId),
          Query.limit(1)
        ]
      );
      
      if (taskCollections.total === 0) {
        throw new Error('Task not found in collection');
      }
      
      // Check if this is the Backlog collection (can't remove from Backlog)
      const collection = await databases.getDocument(
        DATABASE_ID,
        TABLES.COLLECTIONS,
        collectionId
      );
      
      if ((collection as unknown as Collection).collection_key === 'backlog') {
        throw new Error('Cannot remove task from Backlog');
      }
      
      await databases.deleteDocument(
        DATABASE_ID,
        TABLES.TASK_COLLECTIONS,
        taskCollections.documents[0].$id
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove task from collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Reorder tasks within a collection
   */
  const reorderTasksInCollection = useCallback(async (
    collectionId: string,
    taskIds: string[]
  ): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      // Update display_order for each task
      const updates = taskIds.map(async (taskId, index) => {
        const taskCollections = await databases.listDocuments(
          DATABASE_ID,
          TABLES.TASK_COLLECTIONS,
          [
            Query.equal('task_id', taskId),
            Query.equal('collection_id', collectionId),
            Query.limit(1)
          ]
        );
        
        if (taskCollections.total > 0) {
          await databases.updateDocument(
            DATABASE_ID,
            TABLES.TASK_COLLECTIONS,
            taskCollections.documents[0].$id,
            { display_order: index }
          );
        }
      });
      
      await Promise.all(updates);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reorder tasks';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Initialize default collections for a new user
   */
  const initializeUserCollections = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Check if user already has collections
      const existing = await databases.listDocuments(
        DATABASE_ID,
        TABLES.COLLECTIONS,
        [
          Query.equal('user_id', user.$id),
          Query.limit(1)
        ]
      );
      
      if (existing.total > 0) {
        return; // User already has collections
      }
      
      // Create system collections
      const systemCollections = [
        { key: 'backlog', name: 'Backlog', order: 0 },
        { key: 'today', name: 'Today', order: 1 },
        { key: 'this_sprint', name: 'This Sprint', order: 2 }
      ];
      
      for (const col of systemCollections) {
        await databases.createDocument(
          DATABASE_ID,
          TABLES.COLLECTIONS,
          ID.unique(),
          {
            name: col.name,
            user_id: user.$id,
            collection_type: 'system',
            collection_key: col.key,
            display_order: col.order,
            is_expanded: true
          }
        );
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize collections';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user]);

  return {
    loading,
    error,
    fetchCollections,
    createCollection,
    updateCollection,
    deleteCollection,
    addTaskToCollection,
    removeTaskFromCollection,
    reorderTasksInCollection,
    initializeUserCollections
  };
}
