import { Success } from '@/types/success';

/**
 * Interface for Success repository
 * Handles all database operations for successes
 */
export interface ISuccessRepository {
  /**
   * Find a success by its ID
   */
  findById(successId: string): Promise<Success>;

  /**
   * Find all successes for a user on a specific date
   * @param userId - User ID
   * @param date - Date string (ISO format) to filter successes
   */
  findByUserAndDate(userId: string, date: string): Promise<Success[]>;

  /**
   * Get the highest display_order value for a user on a specific date
   * Used to calculate next order when creating successes
   */
  getMaxDisplayOrder(userId: string, date: string): Promise<number>;

  /**
   * Create a new success
   */
  create(data: {
    title: string;
    tags?: string;
    success_date: string;
    display_order: number;
    user_id: string;
  }): Promise<Success>;

  /**
   * Update an existing success
   */
  update(successId: string, updates: Partial<Success>): Promise<Success>;

  /**
   * Delete a success
   */
  delete(successId: string): Promise<void>;
}
