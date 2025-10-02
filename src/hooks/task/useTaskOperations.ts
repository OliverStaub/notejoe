import { useState, useCallback } from 'react';
import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { Task } from '@/types/task';
import { useAuth } from '@/contexts/AuthContext';
import { Query } from 'appwrite';

interface CreateTaskData {
  title: string;
  description?: string;
  estimated_time: number;
  deadline: string;
  tags?: string;
  state: 'new' | 'done';
}

export function useTaskOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const fetchTasks = useCallback(async (): Promise<Task[]> => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      const response = await databases.listDocuments(
        DATABASE_ID,
        TABLES.TASKS,
        [
          Query.equal('user_id', user.$id),
          Query.equal('state', 'new'),
          Query.orderAsc('global_order')
        ]
      );
      
      return response.documents as unknown as Task[];
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tasks';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const createTask = useCallback(async (taskData: CreateTaskData): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('User not authenticated');
      }
      
      // Get the current highest order value to append to the end
      const existingTasks = await databases.listDocuments(
        DATABASE_ID,
        TABLES.TASKS,
        [
          Query.equal('user_id', user.$id),
          Query.equal('state', 'new'),
          Query.orderDesc('global_order'),
          Query.limit(1)
        ]
      );
      
      const nextOrder = existingTasks.documents.length > 0 
        ? ((existingTasks.documents[0] as unknown as Task).global_order || 0) + 1 
        : 0;
      
      const response = await databases.createDocument(
        DATABASE_ID,
        TABLES.TASKS,
        'unique()',
        {
          ...taskData,
          user_id: user.$id,
          global_order: nextOrder
        }
      );
      return response as unknown as Task;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const response = await databases.updateDocument(
        DATABASE_ID,
        TABLES.TASKS,
        taskId,
        updates
      );
      return response as unknown as Task;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update task';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const markTaskAsDone = useCallback(async (taskId: string): Promise<void> => {
    await updateTask(taskId, { state: 'done' });
  }, [updateTask]);

  return {
    loading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    markTaskAsDone
  };
}
