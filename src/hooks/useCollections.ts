import { useState, useCallback, useMemo } from 'react';
import { Collection, TaskCollection, CollectionWithChildren } from '@/types/collection';
import { useAuth } from '@/contexts/AuthContext';
import { CollectionService, CreateCollectionData as ServiceCreateCollectionData } from '@/lib/services';
import { CollectionRepository, TaskCollectionRepository, TaskRepository } from '@/lib/repositories';

// Re-export for backward compatibility
export type CreateCollectionData = ServiceCreateCollectionData;

/**
 * Hook for collection operations
 * Now uses CollectionService for business logic (3-layer architecture)
 */
export function useCollections() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Initialize service layer (only once per hook instance)
  const collectionService = useMemo(() => {
    const collectionRepo = new CollectionRepository();
    const taskCollectionRepo = new TaskCollectionRepository();
    const taskRepo = new TaskRepository();
    return new CollectionService(collectionRepo, taskCollectionRepo, taskRepo);
  }, []);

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

      return await collectionService.getUserCollections(user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch collections';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

      return await collectionService.createCollection(data, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

      return await collectionService.updateCollection(collectionId, updates);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Delete a collection (only if it's empty and user-created)
   */
  const deleteCollection = useCallback(async (collectionId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await collectionService.deleteCollection(collectionId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Delete a collection with task cleanup options
   */
  const deleteCollectionWithTasks = useCallback(async (
    collectionId: string,
    moveToBacklog: boolean
  ): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      await collectionService.deleteCollectionWithTasks(collectionId, user.$id, moveToBacklog);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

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

      return await collectionService.addTaskToCollection(taskId, collectionId, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add task to collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

      if (!user) {
        throw new Error('User not authenticated');
      }

      await collectionService.removeTaskFromCollection(taskId, collectionId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove task from collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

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

      if (!user) {
        throw new Error('User not authenticated');
      }

      await collectionService.reorderTasksInCollection(collectionId, taskIds, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reorder tasks';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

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

      await collectionService.initializeUserCollections(user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize collections';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  /**
   * Get collections that a task belongs to
   */
  const getTaskCollections = useCallback(async (taskId: string): Promise<string[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await collectionService.getTaskCollections(taskId, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to get task collections';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  /**
   * Sync task collections during edit
   */
  const syncTaskCollections = useCallback(async (
    taskId: string,
    collectionIds: string[]
  ): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      await collectionService.syncTaskCollections(taskId, collectionIds, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to sync task collections';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // collectionService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return {
    loading,
    error,
    fetchCollections,
    createCollection,
    updateCollection,
    deleteCollection,
    deleteCollectionWithTasks,
    addTaskToCollection,
    removeTaskFromCollection,
    reorderTasksInCollection,
    initializeUserCollections,
    getTaskCollections,
    syncTaskCollections
  };
}
