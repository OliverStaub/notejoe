import { ActivityPlan } from '@/types/activity';

export interface IActivityPlanRepository {
  /**
   * Find all activity plans for a user on a specific date
   */
  findByUserAndDate(userId: string, date: string): Promise<ActivityPlan[]>;

  /**
   * Find all plans for a specific activity
   */
  findByActivityId(activityId: string): Promise<ActivityPlan[]>;

  /**
   * Find all plans for a user, sorted by date
   */
  findByUserId(userId: string): Promise<ActivityPlan[]>;

  /**
   * Create a new activity plan
   */
  create(data: {
    activity_id: string;
    planned_date: string;
    user_id: string;
  }): Promise<ActivityPlan>;

  /**
   * Delete a specific activity plan
   */
  delete(planId: string): Promise<void>;

  /**
   * Delete all plans for an activity on a specific date
   */
  deleteByActivityAndDate(activityId: string, date: string): Promise<void>;

  /**
   * Check if an activity is already planned on a specific date
   */
  exists(activityId: string, date: string): Promise<boolean>;
}
