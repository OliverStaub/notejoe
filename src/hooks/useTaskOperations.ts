import { useState, useCallback } from 'react';
import { databases, DATABASE_ID, COLLECTIONS } from '@/lib/appwrite';
import { Task } from '@/types/task';

interface CreateTaskData {
  title: string;
  description?: string;
  estimatedTime: number;
  deadline: string;
  tags?: string;
  state: 'new' | 'done';
}

export function useTaskOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async (): Promise<Task[]> => {
    if (!databases) {
      throw new Error('Appwrite not initialized');
    }
    
    try {
      setLoading(true);
      setError(null);
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.TASKS
      );
      // Filter out completed tasks
      const activeTasks = (response.documents as unknown as Task[]).filter(task => task.state !== 'done');
      return activeTasks;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tasks';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const createTask = useCallback(async (taskData: CreateTaskData): Promise<Task> => {
    if (!databases) {
      throw new Error('Appwrite not initialized');
    }
    
    try {
      setLoading(true);
      setError(null);
      const response = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        'unique()',
        taskData
      );
      return response as unknown as Task;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create task';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateTask = useCallback(async (taskId: string, updates: Partial<Task>): Promise<Task> => {
    if (!databases) {
      throw new Error('Appwrite not initialized');
    }
    
    try {
      setLoading(true);
      setError(null);
      const response = await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.TASKS,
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
