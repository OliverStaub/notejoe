import { supabase, TABLES } from '@/lib/supabase';
import { Success } from '@/types/success';
import { ISuccessRepository } from './interfaces/ISuccessRepository';

/**
 * Success Repository - Supabase Implementation
 * Handles all database operations for successes
 */
export class SuccessRepository implements ISuccessRepository {
  async findById(successId: string): Promise<Success> {
    const { data, error } = await supabase
      .from(TABLES.SUCCESSES)
      .select('*')
      .eq('id', successId)
      .single();

    if (error) throw error;
    return data as Success;
  }

  async findByUserAndDate(userId: string, date: string): Promise<Success[]> {
    // Extract just the date part (YYYY-MM-DD) for comparison
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data, error } = await supabase
      .from(TABLES.SUCCESSES)
      .select('*')
      .eq('user_id', userId)
      .gte('success_date', startOfDay.toISOString())
      .lte('success_date', endOfDay.toISOString())
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data as Success[];
  }

  async getMaxDisplayOrder(userId: string, date: string): Promise<number> {
    // Extract just the date part (YYYY-MM-DD) for comparison
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const { data, error } = await supabase
      .from(TABLES.SUCCESSES)
      .select('display_order')
      .eq('user_id', userId)
      .gte('success_date', startOfDay.toISOString())
      .lte('success_date', endOfDay.toISOString())
      .order('display_order', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return -1; // No successes yet, next order will be 0
    }

    return data[0].display_order ?? 0;
  }

  async create(data: {
    title: string;
    tags?: string;
    success_date: string;
    display_order: number;
    user_id: string;
  }): Promise<Success> {
    const { data: success, error } = await supabase
      .from(TABLES.SUCCESSES)
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return success as Success;
  }

  async update(successId: string, updates: Partial<Success>): Promise<Success> {
    const { data, error } = await supabase
      .from(TABLES.SUCCESSES)
      .update(updates)
      .eq('id', successId)
      .select()
      .single();

    if (error) throw error;
    return data as Success;
  }

  async delete(successId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.SUCCESSES)
      .delete()
      .eq('id', successId);

    if (error) throw error;
  }
}
