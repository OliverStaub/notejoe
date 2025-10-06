import { useState, useCallback, useMemo } from 'react';
import { Task } from '@/types/task';
import { useAuth } from '@/contexts/AuthContext';
import { TaskService, CreateTaskData as ServiceCreateTaskData } from '@/lib/services';
import { TaskRepository, TaskCollectionRepository } from '@/lib/repositories';

// Re-export for backward compatibility
export interface CreateTaskData extends Omit<ServiceCreateTaskData, 'state'> {
  state: 'new' | 'done';
}

/**
 * Hook for task operations
 * Now uses TaskService for business logic (3-layer architecture)
 */
export function useTaskOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Initialize service layer (only once per hook instance)
  const taskService = useMemo(() => {
    const taskRepo = new TaskRepository();
    const taskCollectionRepo = new TaskCollectionRepository();
    return new TaskService(taskRepo, taskCollectionRepo);
  }, []);

  const fetchTasks = useCallback(async (): Promise<Task[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await taskService.getUserTasks(user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tasks';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // taskService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchTasksByCollection = useCallback(async (collectionId: string): Promise<Task[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await taskService.getTasksByCollection(collectionId, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tasks';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // taskService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const createTask = useCallback(async (taskData: CreateTaskData): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      // Remove state from taskData as service handles it
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { state, ...serviceData } = taskData;

      return await taskService.createTask(serviceData, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // taskService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);

      return await taskService.updateTask(taskId, updates);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update task';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // taskService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markTaskAsDone = useCallback(async (taskId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await taskService.markTaskAsDone(taskId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to mark task as done';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // taskService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    loading,
    error,
    fetchTasks,
    fetchTasksByCollection,
    createTask,
    updateTask,
    markTaskAsDone
  };
}
