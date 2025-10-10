import { supabase, TABLES } from '@/lib/supabase';
import { ActivityPlan } from '@/types/activity';
import { IActivityPlanRepository } from './interfaces/IActivityPlanRepository';
import type { Database } from '@/types/supabase';

type ActivityPlanInsert = Database['public']['Tables']['activity_plans']['Insert'];

/**
 * Activity Plan Repository - Supabase Implementation
 * Handles all database operations for activity plans
 */
export class ActivityPlanRepository implements IActivityPlanRepository {
  async findByUserAndDate(userId: string, date: string): Promise<ActivityPlan[]> {
    const dateObj = new Date(date);
    const startOfDay = new Date(dateObj);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(dateObj);
    endOfDay.setHours(23, 59, 59, 999);

    const { data, error } = await supabase
      .from(TABLES.ACTIVITY_PLANS)
      .select('*')
      .eq('user_id', userId)
      .gte('planned_date', startOfDay.toISOString())
      .lte('planned_date', endOfDay.toISOString());

    if (error) throw error;
    return (data || []) as ActivityPlan[];
  }

  async findByUserId(userId: string): Promise<ActivityPlan[]> {
    const { data, error } = await supabase
      .from(TABLES.ACTIVITY_PLANS)
      .select('*')
      .eq('user_id', userId);

    if (error) throw error;
    return (data || []) as ActivityPlan[];
  }

  async findByActivityId(activityId: string): Promise<ActivityPlan[]> {
    const { data, error } = await supabase
      .from(TABLES.ACTIVITY_PLANS)
      .select('*')
      .eq('activity_id', activityId)
      .order('planned_date', { ascending: true });

    if (error) throw error;
    return (data || []) as ActivityPlan[];
  }

  async create(data: {
    activity_id: string;
    planned_date: string;
    user_id: string;
  }): Promise<ActivityPlan> {
    const insertData: ActivityPlanInsert = data;

    const { data: activityPlan, error } = await supabase
      .from(TABLES.ACTIVITY_PLANS)
      .insert(insertData)
      .select()
      .single();

    if (error) throw error;
    return activityPlan as ActivityPlan;
  }

  async delete(planId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.ACTIVITY_PLANS)
      .delete()
      .eq('id', planId);

    if (error) throw error;
  }

  async deleteByActivityId(activityId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.ACTIVITY_PLANS)
      .delete()
      .eq('activity_id', activityId);

    if (error) throw error;
  }

  async deleteByActivityAndDate(activityId: string, date: string): Promise<void> {
    const dateObj = new Date(date);
    const startOfDay = new Date(dateObj);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(dateObj);
    endOfDay.setHours(23, 59, 59, 999);

    const { error } = await supabase
      .from(TABLES.ACTIVITY_PLANS)
      .delete()
      .eq('activity_id', activityId)
      .gte('planned_date', startOfDay.toISOString())
      .lte('planned_date', endOfDay.toISOString());

    if (error) throw error;
  }

  async exists(activityId: string, date: string): Promise<boolean> {
    const dateObj = new Date(date);
    const startOfDay = new Date(dateObj);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(dateObj);
    endOfDay.setHours(23, 59, 59, 999);

    const { data, error } = await supabase
      .from(TABLES.ACTIVITY_PLANS)
      .select('id')
      .eq('activity_id', activityId)
      .gte('planned_date', startOfDay.toISOString())
      .lte('planned_date', endOfDay.toISOString())
      .limit(1);

    if (error) throw error;
    return (data?.length ?? 0) > 0;
  }
}
