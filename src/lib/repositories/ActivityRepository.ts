import { supabase, TABLES } from '@/lib/supabase';
import { Activity } from '@/types/activity';
import { IActivityRepository } from './interfaces/IActivityRepository';
import type { Database } from '@/types/supabase';

type ActivityInsert = Database['public']['Tables']['activities']['Insert'];
type ActivityUpdate = Database['public']['Tables']['activities']['Update'];

/**
 * Activity Repository - Supabase Implementation
 * Handles all database operations for activities
 */
export class ActivityRepository implements IActivityRepository {
  async findById(activityId: string): Promise<Activity> {
    const { data, error } = await supabase
      .from(TABLES.ACTIVITIES)
      .select('*')
      .eq('id', activityId)
      .single();

    if (error) throw error;
    return data as Activity;
  }

  async findByUserId(userId: string): Promise<Activity[]> {
    const { data, error } = await supabase
      .from(TABLES.ACTIVITIES)
      .select('*')
      .eq('user_id', userId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return (data || []) as Activity[];
  }

  async getMaxDisplayOrder(userId: string): Promise<number> {
    const { data, error } = await supabase
      .from(TABLES.ACTIVITIES)
      .select('display_order')
      .eq('user_id', userId)
      .order('display_order', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return -1;
    }

    return (data as { display_order: number | null }[])[0].display_order ?? 0;
  }

  async create(data: {
    title: string;
    description?: string;
    location?: string;
    persons?: string;
    tags?: string;
    display_order: number;
    user_id: string;
  }): Promise<Activity> {
    const insertData: ActivityInsert = data;

    const { data: activity, error } = await supabase
      .from(TABLES.ACTIVITIES)
      .insert(insertData)
      .select()
      .single();

    if (error) throw error;
    return activity as Activity;
  }

  async update(activityId: string, updates: Partial<Activity>): Promise<Activity> {
    const updateData: ActivityUpdate = updates;

    const { data, error } = await supabase
      .from(TABLES.ACTIVITIES)
      .update(updateData)
      .eq('id', activityId)
      .select()
      .single();

    if (error) throw error;
    return data as Activity;
  }

  async delete(activityId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.ACTIVITIES)
      .delete()
      .eq('id', activityId);

    if (error) throw error;
  }

  async updateDisplayOrder(activityId: string, displayOrder: number): Promise<void> {
    const updateData: ActivityUpdate = { display_order: displayOrder };

    const { error } = await supabase
      .from(TABLES.ACTIVITIES)
      .update(updateData)
      .eq('id', activityId);

    if (error) throw error;
  }

  async reorder(userId: string, activityIds: string[]): Promise<void> {
    const updates = activityIds.map((id, index) => ({
      id,
      display_order: index
    }));

    for (const update of updates) {
      const updateData: ActivityUpdate = { display_order: update.display_order };

      const { error } = await supabase
        .from(TABLES.ACTIVITIES)
        .update(updateData)
        .eq('id', update.id)
        .eq('user_id', userId);

      if (error) throw error;
    }
  }
}
