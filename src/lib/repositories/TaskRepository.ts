import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { Task } from '@/types/task';
import { ITaskRepository } from './interfaces/ITaskRepository';
import { Query } from 'appwrite';

/**
 * Task Repository - Appwrite Implementation
 * Handles all database operations for tasks
 */
export class TaskRepository implements ITaskRepository {
  async findById(taskId: string): Promise<Task> {
    const response = await databases.getDocument(
      DATABASE_ID,
      TABLES.TASKS,
      taskId
    );
    return response as unknown as Task;
  }

  async findByUserId(userId: string, state?: 'new' | 'done'): Promise<Task[]> {
    const queries = [
      Query.equal('user_id', userId),
      Query.orderAsc('global_order')
    ];

    if (state) {
      queries.push(Query.equal('state', state));
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASKS,
      queries
    );

    return response.documents as unknown as Task[];
  }

  async findByIds(taskIds: string[], userId: string, state?: 'new' | 'done'): Promise<Task[]> {
    if (taskIds.length === 0) {
      return [];
    }

    const queries = [
      Query.equal('$id', taskIds),
      Query.equal('user_id', userId)
    ];

    if (state) {
      queries.push(Query.equal('state', state));
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASKS,
      queries
    );

    return response.documents as unknown as Task[];
  }

  async getMaxGlobalOrder(userId: string): Promise<number> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASKS,
      [
        Query.equal('user_id', userId),
        Query.equal('state', 'new'),
        Query.orderDesc('global_order'),
        Query.limit(1)
      ]
    );

    if (response.documents.length === 0) {
      return -1; // No tasks yet, next order will be 0
    }

    const task = response.documents[0] as unknown as Task;
    return task.global_order ?? 0;
  }

  async create(data: {
    title: string;
    description?: string;
    estimated_time: number;
    deadline: string;
    tags?: string;
    state: 'new' | 'done';
    user_id: string;
    global_order: number;
  }): Promise<Task> {
    const response = await databases.createDocument(
      DATABASE_ID,
      TABLES.TASKS,
      'unique()',
      data
    );

    return response as unknown as Task;
  }

  async update(taskId: string, updates: Partial<Task>): Promise<Task> {
    const response = await databases.updateDocument(
      DATABASE_ID,
      TABLES.TASKS,
      taskId,
      updates
    );

    return response as unknown as Task;
  }

  async delete(taskId: string): Promise<void> {
    await databases.deleteDocument(
      DATABASE_ID,
      TABLES.TASKS,
      taskId
    );
  }
}
