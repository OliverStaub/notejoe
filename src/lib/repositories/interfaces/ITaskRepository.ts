import { Task } from '@/types/task';

/**
 * Interface for Task repository
 * Handles all database operations for tasks
 */
export interface ITaskRepository {
  /**
   * Find a task by its ID
   */
  findById(taskId: string): Promise<Task>;

  /**
   * Find all tasks for a specific user
   * @param userId - User ID
   * @param state - Optional filter by state ('new' | 'done')
   */
  findByUserId(userId: string, state?: 'new' | 'done'): Promise<Task[]>;

  /**
   * Find tasks by their IDs
   * @param taskIds - Array of task IDs
   * @param userId - User ID for security
   * @param state - Optional filter by state
   */
  findByIds(taskIds: string[], userId: string, state?: 'new' | 'done'): Promise<Task[]>;

  /**
   * Get the highest global_order value for a user
   * Used to calculate next order when creating tasks
   */
  getMaxGlobalOrder(userId: string): Promise<number>;

  /**
   * Create a new task
   */
  create(data: {
    title: string;
    description?: string;
    estimated_time: number;
    deadline: string;
    tags?: string;
    state: 'new' | 'done';
    user_id: string;
    global_order: number;
  }): Promise<Task>;

  /**
   * Update an existing task
   */
  update(taskId: string, updates: Partial<Task>): Promise<Task>;

  /**
   * Delete a task
   */
  delete(taskId: string): Promise<void>;
}
