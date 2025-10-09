import { supabase, TABLES } from '@/lib/supabase';
import { Task } from '@/types/task';
import { ITaskRepository } from './interfaces/ITaskRepository';
import { taskCreateSchema, taskUpdateSchema, validateInput } from '@/lib/validation/schemas';
import { sanitizeTags } from '@/lib/security/sanitization';
import type { Database } from '@/types/supabase';

type TaskInsert = Database['public']['Tables']['tasks']['Insert'];
type TaskUpdate = Database['public']['Tables']['tasks']['Update'];

/**
 * Task Repository - Supabase Implementation
 * Handles all database operations for tasks with input validation and sanitization
 */
export class TaskRepository implements ITaskRepository {
  async findById(taskId: string): Promise<Task> {
    const { data, error } = await supabase
      .from(TABLES.TASKS)
      .select('*')
      .eq('id', taskId)
      .single();

    if (error) throw error;
    return data as Task;
  }

  async findByUserId(userId: string, state?: 'new' | 'done'): Promise<Task[]> {
    let query = supabase
      .from(TABLES.TASKS)
      .select('*')
      .eq('user_id', userId)
      .order('global_order', { ascending: true });

    if (state) {
      query = query.eq('state', state);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as Task[];
  }

  async findByIds(taskIds: string[], userId: string, state?: 'new' | 'done'): Promise<Task[]> {
    if (taskIds.length === 0) {
      return [];
    }

    let query = supabase
      .from(TABLES.TASKS)
      .select('*')
      .in('id', taskIds)
      .eq('user_id', userId);

    if (state) {
      query = query.eq('state', state);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as Task[];
  }

  async getMaxGlobalOrder(userId: string): Promise<number> {
    const { data, error } = await supabase
      .from(TABLES.TASKS)
      .select('global_order')
      .eq('user_id', userId)
      .eq('state', 'new')
      .order('global_order', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return -1; // No tasks yet, next order will be 0
    }

    return data[0].global_order ?? 0;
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
    // Sanitize tags before validation
    const sanitizedData = {
      ...data,
      tags: data.tags ? sanitizeTags(data.tags) : undefined,
    };

    // Validate input
    const validatedData = validateInput(taskCreateSchema, sanitizedData);

    const insertData: TaskInsert = validatedData as TaskInsert;

    const { data: task, error } = await supabase
      .from(TABLES.TASKS)
      .insert(insertData)
      .select()
      .single();

    if (error) throw error;
    return task as Task;
  }

  async update(taskId: string, updates: Partial<Task>): Promise<Task> {
    // Sanitize tags if present
    const sanitizedUpdates = {
      ...updates,
      tags: updates.tags ? sanitizeTags(updates.tags) : undefined,
    };

    // Validate input
    const validatedUpdates = validateInput(taskUpdateSchema, sanitizedUpdates);

    const updateData: TaskUpdate = validatedUpdates as TaskUpdate;

    const { data, error } = await supabase
      .from(TABLES.TASKS)
      .update(updateData)
      .eq('id', taskId)
      .select()
      .single();

    if (error) throw error;
    return data as Task;
  }

  async delete(taskId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.TASKS)
      .delete()
      .eq('id', taskId);

    if (error) throw error;
  }
}
