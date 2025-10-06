import { Activity, ActivityPlan, ActivityWithPlans } from '@/types/activity';
import { IActivityRepository } from '../repositories/interfaces/IActivityRepository';
import { IActivityPlanRepository } from '../repositories/interfaces/IActivityPlanRepository';

export interface CreateActivityData {
  title: string;
  description?: string;
  location?: string;
  persons?: string;
  tags?: string;
}

/**
 * Activity Service - Business Logic Layer
 * Contains activity-related business rules and orchestration
 */
export class ActivityService {
  constructor(
    private activityRepo: IActivityRepository,
    private activityPlanRepo: IActivityPlanRepository
  ) {}

  /**
   * Get all activities for a user
   * Business rule: Returns activities ordered by display_order
   */
  async getUserActivities(userId: string): Promise<Activity[]> {
    return this.activityRepo.findByUserId(userId);
  }

  /**
   * Get all activities with their planned dates
   */
  async getUserActivitiesWithPlans(userId: string): Promise<ActivityWithPlans[]> {
    const activities = await this.activityRepo.findByUserId(userId);
    const activitiesWithPlans: ActivityWithPlans[] = [];

    for (const activity of activities) {
      const plans = await this.activityPlanRepo.findByActivityId(activity.$id);
      activitiesWithPlans.push({
        ...activity,
        plans
      });
    }

    return activitiesWithPlans;
  }

  /**
   * Create a new activity
   * Business rules:
   * - Title is required
   * - Calculate next display_order automatically
   */
  async createActivity(data: CreateActivityData, userId: string): Promise<Activity> {
    // Validate title
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Activity title is required');
    }

    // Calculate next display_order
    const maxOrder = await this.activityRepo.getMaxDisplayOrder(userId);
    const nextOrder = maxOrder + 1;

    // Create activity
    const activity = await this.activityRepo.create({
      ...data,
      user_id: userId,
      display_order: nextOrder,
    });

    return activity;
  }

  /**
   * Update an activity
   * Business rule: Validate title if it's being updated
   */
  async updateActivity(activityId: string, updates: Partial<Activity>): Promise<Activity> {
    // Validate title if being updated
    if (updates.title !== undefined && updates.title.trim().length === 0) {
      throw new Error('Activity title cannot be empty');
    }

    return this.activityRepo.update(activityId, updates);
  }

  /**
   * Delete an activity
   * Business rule: Also delete all associated plans
   */
  async deleteActivity(activityId: string): Promise<void> {
    // Delete all plans for this activity
    const plans = await this.activityPlanRepo.findByActivityId(activityId);
    await Promise.all(plans.map(plan => this.activityPlanRepo.delete(plan.$id)));

    // Delete the activity itself
    await this.activityRepo.delete(activityId);
  }

  /**
   * Reorder activities
   * Business rule: Update display_order for all activities
   */
  async reorderActivities(activityIds: string[]): Promise<void> {
    // Update display_order for each activity
    const updates = activityIds.map((activityId, index) =>
      this.activityRepo.updateDisplayOrder(activityId, index)
    );

    await Promise.all(updates);
  }

  /**
   * Plan an activity for a specific date
   * Business rule: Cannot plan same activity on same date twice
   */
  async planActivity(activityId: string, date: string, userId: string): Promise<ActivityPlan> {
    // Check if already planned
    const exists = await this.activityPlanRepo.exists(activityId, date);
    if (exists) {
      throw new Error('Activity is already planned for this date');
    }

    // Create plan
    return this.activityPlanRepo.create({
      activity_id: activityId,
      planned_date: date,
      user_id: userId,
    });
  }

  /**
   * Remove an activity from a specific date
   */
  async unplanActivity(activityId: string, date: string): Promise<void> {
    await this.activityPlanRepo.deleteByActivityAndDate(activityId, date);
  }

  /**
   * Get all activities planned for a specific date
   */
  async getActivitiesForDate(userId: string, date: string): Promise<Activity[]> {
    const plans = await this.activityPlanRepo.findByUserAndDate(userId, date);
    const activityIds = plans.map(p => p.activity_id);

    // Fetch all activities
    const activities: Activity[] = [];
    for (const activityId of activityIds) {
      try {
        const activity = await this.activityRepo.findById(activityId);
        activities.push(activity);
      } catch (err) {
        console.error(`Failed to fetch activity ${activityId}:`, err);
      }
    }

    return activities;
  }

  /**
   * Get all planned activities sorted by date
   */
  async getAllPlannedActivities(userId: string): Promise<{ date: string; activities: Activity[] }[]> {
    const allPlans = await this.activityPlanRepo.findByUserId(userId);

    // Group plans by date
    const plansByDate = new Map<string, string[]>(); // date -> activity IDs

    for (const plan of allPlans) {
      const dateKey = new Date(plan.planned_date).toISOString().split('T')[0];
      const activityIds = plansByDate.get(dateKey) || [];
      if (!activityIds.includes(plan.activity_id)) {
        activityIds.push(plan.activity_id);
      }
      plansByDate.set(dateKey, activityIds);
    }

    // Fetch activities for each date
    const result: { date: string; activities: Activity[] }[] = [];

    for (const [date, activityIds] of plansByDate) {
      const activities: Activity[] = [];
      for (const activityId of activityIds) {
        try {
          const activity = await this.activityRepo.findById(activityId);
          activities.push(activity);
        } catch (err) {
          console.error(`Failed to fetch activity ${activityId}:`, err);
        }
      }
      result.push({ date, activities });
    }

    // Sort by date
    result.sort((a, b) => a.date.localeCompare(b.date));

    return result;
  }
}
