import { supabase, TABLES } from '@/lib/supabase';
import { TaskCollection } from '@/types/collection';
import { ITaskCollectionRepository } from './interfaces/ITaskCollectionRepository';

/**
 * TaskCollection Repository - Supabase Implementation
 * Handles many-to-many relationships between tasks and collections
 */
export class TaskCollectionRepository implements ITaskCollectionRepository {
  async findByCollectionId(collectionId: string, userId: string): Promise<TaskCollection[]> {
    const { data, error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .select('*')
      .eq('collection_id', collectionId)
      .eq('user_id', userId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data as TaskCollection[];
  }

  async findByTaskId(taskId: string, userId: string): Promise<TaskCollection[]> {
    const { data, error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .select('*')
      .eq('task_id', taskId)
      .eq('user_id', userId);

    if (error) throw error;
    return data as TaskCollection[];
  }

  async exists(taskId: string, collectionId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .select('id')
      .eq('task_id', taskId)
      .eq('collection_id', collectionId)
      .limit(1);

    if (error) throw error;
    return (data?.length ?? 0) > 0;
  }

  async getMaxDisplayOrder(collectionId: string): Promise<number> {
    const { data, error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .select('display_order')
      .eq('collection_id', collectionId)
      .order('display_order', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return -1; // No tasks in collection yet
    }

    return data[0].display_order ?? 0;
  }

  async countTasksInCollection(collectionId: string): Promise<number> {
    const { count, error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .select('*', { count: 'exact', head: true })
      .eq('collection_id', collectionId);

    if (error) throw error;
    return count ?? 0;
  }

  async create(data: {
    task_id: string;
    collection_id: string;
    user_id: string;
    display_order: number;
    added_at?: string;
  }): Promise<TaskCollection> {
    const { data: taskCollection, error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .insert({
        ...data,
        added_at: data.added_at || new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return taskCollection as TaskCollection;
  }

  async updateDisplayOrder(taskCollectionId: string, displayOrder: number): Promise<TaskCollection> {
    const { data, error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .update({ display_order: displayOrder })
      .eq('id', taskCollectionId)
      .select()
      .single();

    if (error) throw error;
    return data as TaskCollection;
  }

  async delete(taskId: string, collectionId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .delete()
      .eq('task_id', taskId)
      .eq('collection_id', collectionId);

    if (error) throw error;
  }

  async deleteByTaskId(taskId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .delete()
      .eq('task_id', taskId);

    if (error) throw error;
  }

  async deleteByCollectionId(collectionId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.TASK_COLLECTIONS)
      .delete()
      .eq('collection_id', collectionId);

    if (error) throw error;
  }
}
