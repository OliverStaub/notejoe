import { Activity } from '@/types/activity';

export interface IActivityRepository {
  /**
   * Find all activities for a user
   */
  findByUserId(userId: string): Promise<Activity[]>;

  /**
   * Find a single activity by ID
   */
  findById(activityId: string): Promise<Activity>;

  /**
   * Create a new activity
   */
  create(data: {
    title: string;
    description?: string;
    location?: string;
    persons?: string;
    tags?: string;
    display_order: number;
    user_id: string;
  }): Promise<Activity>;

  /**
   * Update an activity
   */
  update(activityId: string, updates: Partial<Activity>): Promise<Activity>;

  /**
   * Delete an activity
   */
  delete(activityId: string): Promise<void>;

  /**
   * Get the maximum display_order for a user
   */
  getMaxDisplayOrder(userId: string): Promise<number>;

  /**
   * Update display order for an activity
   */
  updateDisplayOrder(activityId: string, displayOrder: number): Promise<void>;
}
