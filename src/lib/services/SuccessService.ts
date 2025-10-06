import { Success } from '@/types/success';
import { ISuccessRepository } from '../repositories/interfaces/ISuccessRepository';

export interface CreateSuccessData {
  title: string;
  tags?: string;
  success_date: string; // ISO date string
}

/**
 * Success Service - Business Logic Layer
 * Contains success-related business rules and orchestration
 */
export class SuccessService {
  constructor(private successRepo: ISuccessRepository) {}

  /**
   * Get all successes for a user on a specific date
   * Business rule: Returns successes ordered by display_order
   */
  async getSuccessesForDate(userId: string, date: string): Promise<Success[]> {
    return this.successRepo.findByUserAndDate(userId, date);
  }

  /**
   * Create a new success
   * Business rules:
   * - Title is required
   * - Calculate next display_order automatically for the given date
   */
  async createSuccess(data: CreateSuccessData, userId: string): Promise<Success> {
    // Validate title
    if (!data.title || data.title.trim().length === 0) {
      throw new Error('Success title is required');
    }

    // Validate date
    if (!data.success_date) {
      throw new Error('Success date is required');
    }

    // Calculate next display_order for this date
    const maxOrder = await this.successRepo.getMaxDisplayOrder(userId, data.success_date);
    const nextOrder = maxOrder + 1;

    // Create success
    const success = await this.successRepo.create({
      ...data,
      user_id: userId,
      display_order: nextOrder,
    });

    return success;
  }

  /**
   * Update a success
   * Business rule: Validate title if it's being updated
   */
  async updateSuccess(successId: string, updates: Partial<Success>): Promise<Success> {
    // Validate title if being updated
    if (updates.title !== undefined && updates.title.trim().length === 0) {
      throw new Error('Success title cannot be empty');
    }

    return this.successRepo.update(successId, updates);
  }

  /**
   * Delete a success
   */
  async deleteSuccess(successId: string): Promise<void> {
    await this.successRepo.delete(successId);
  }

  /**
   * Reorder successes for a specific date
   * Business rule: Update display_order for all successes on the given date
   */
  async reorderSuccesses(userId: string, date: string, successIds: string[]): Promise<void> {
    // Update display_order for each success
    const updates = successIds.map((successId, index) =>
      this.successRepo.update(successId, { display_order: index })
    );

    await Promise.all(updates);
  }
}
