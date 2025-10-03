import { Task } from '@/types/task';
import { ITaskRepository } from '../repositories/interfaces/ITaskRepository';
import { ITaskCollectionRepository } from '../repositories/interfaces/ITaskCollectionRepository';
import { TASK_CONSTANTS } from '../constants';

export interface CreateTaskData {
  title: string;
  description?: string;
  estimated_time: number;
  deadline: string;
  tags?: string;
}

/**
 * Task Service - Business Logic Layer
 * Contains task-related business rules and orchestration
 */
export class TaskService {
  constructor(
    private taskRepo: ITaskRepository,
    private taskCollectionRepo: ITaskCollectionRepository
  ) {}

  /**
   * Get all active tasks for a user
   * Business rule: Only fetch 'new' tasks by default
   */
  async getUserTasks(userId: string): Promise<Task[]> {
    return this.taskRepo.findByUserId(userId, 'new');
  }

  /**
   * Get tasks in a specific collection
   * Business rule: Maintain display_order from task_collections
   */
  async getTasksByCollection(collectionId: string, userId: string): Promise<Task[]> {
    // Get task-collection relationships ordered by display_order
    const taskCollections = await this.taskCollectionRepo.findByCollectionId(
      collectionId,
      userId
    );

    if (taskCollections.length === 0) {
      return [];
    }

    // Get the actual tasks
    const taskIds = taskCollections.map(tc => tc.task_id);
    const tasks = await this.taskRepo.findByIds(taskIds, userId, 'new');

    // Sort tasks by display_order from task_collections
    const taskMap = new Map(tasks.map(task => [task.$id, task]));
    const orderedTasks = taskCollections
      .map(tc => taskMap.get(tc.task_id))
      .filter((task): task is Task => task !== undefined);

    return orderedTasks;
  }

  /**
   * Create a new task
   * Business rules:
   * - Estimated time must be at least MIN_ESTIMATED_TIME
   * - Calculate next global_order automatically
   * - State defaults to 'new'
   */
  async createTask(data: CreateTaskData, userId: string): Promise<Task> {
    // Validate estimated time
    if (data.estimated_time < TASK_CONSTANTS.MIN_ESTIMATED_TIME) {
      throw new Error(
        `Estimated time must be at least ${TASK_CONSTANTS.MIN_ESTIMATED_TIME} minutes`
      );
    }

    // Validate title
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Task title is required');
    }

    // Calculate next global_order
    const maxOrder = await this.taskRepo.getMaxGlobalOrder(userId);
    const nextOrder = maxOrder + 1;

    // Create task
    const task = await this.taskRepo.create({
      ...data,
      state: 'new',
      user_id: userId,
      global_order: nextOrder,
    });

    return task;
  }

  /**
   * Update a task
   * Business rule: Validate estimated_time if it's being updated
   */
  async updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
    // Validate estimated_time if being updated
    if (
      updates.estimated_time !== undefined &&
      updates.estimated_time < TASK_CONSTANTS.MIN_ESTIMATED_TIME
    ) {
      throw new Error(
        `Estimated time must be at least ${TASK_CONSTANTS.MIN_ESTIMATED_TIME} minutes`
      );
    }

    // Validate title if being updated
    if (updates.title !== undefined && updates.title.trim().length === 0) {
      throw new Error('Task title cannot be empty');
    }

    return this.taskRepo.update(taskId, updates);
  }

  /**
   * Mark a task as done
   * Business rule: Change state to 'done'
   */
  async markTaskAsDone(taskId: string): Promise<Task> {
    return this.taskRepo.update(taskId, { state: 'done' });
  }

  /**
   * Delete a task
   * Business rule: Also delete all task-collection relationships
   */
  async deleteTask(taskId: string): Promise<void> {
    // First, remove from all collections
    await this.taskCollectionRepo.deleteByTaskId(taskId);

    // Then delete the task
    await this.taskRepo.delete(taskId);
  }

  /**
   * Reorder tasks globally
   * Business rule: Update global_order for affected tasks
   */
  async reorderTasks(userId: string, taskIds: string[]): Promise<void> {
    // Update global_order for each task
    const updates = taskIds.map((taskId, index) =>
      this.taskRepo.update(taskId, { global_order: index })
    );

    await Promise.all(updates);
  }
}
