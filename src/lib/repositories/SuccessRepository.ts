import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { Success } from '@/types/success';
import { ISuccessRepository } from './interfaces/ISuccessRepository';
import { Query } from 'appwrite';

/**
 * Success Repository - Appwrite Implementation
 * Handles all database operations for successes
 */
export class SuccessRepository implements ISuccessRepository {
  async findById(successId: string): Promise<Success> {
    const response = await databases.getDocument(
      DATABASE_ID,
      TABLES.SUCCESSES,
      successId
    );
    return response as unknown as Success;
  }

  async findByUserAndDate(userId: string, date: string): Promise<Success[]> {
    // Extract just the date part (YYYY-MM-DD) for comparison
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const queries = [
      Query.equal('user_id', userId),
      Query.greaterThanEqual('success_date', startOfDay.toISOString()),
      Query.lessThanEqual('success_date', endOfDay.toISOString()),
      Query.orderAsc('display_order')
    ];

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.SUCCESSES,
      queries
    );

    return response.documents as unknown as Success[];
  }

  async getMaxDisplayOrder(userId: string, date: string): Promise<number> {
    // Extract just the date part (YYYY-MM-DD) for comparison
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.SUCCESSES,
      [
        Query.equal('user_id', userId),
        Query.greaterThanEqual('success_date', startOfDay.toISOString()),
        Query.lessThanEqual('success_date', endOfDay.toISOString()),
        Query.orderDesc('display_order'),
        Query.limit(1)
      ]
    );

    if (response.documents.length === 0) {
      return -1; // No successes yet, next order will be 0
    }

    const success = response.documents[0] as unknown as Success;
    return success.display_order ?? 0;
  }

  async create(data: {
    title: string;
    tags?: string;
    success_date: string;
    display_order: number;
    user_id: string;
  }): Promise<Success> {
    const response = await databases.createDocument(
      DATABASE_ID,
      TABLES.SUCCESSES,
      'unique()',
      data
    );

    return response as unknown as Success;
  }

  async update(successId: string, updates: Partial<Success>): Promise<Success> {
    const response = await databases.updateDocument(
      DATABASE_ID,
      TABLES.SUCCESSES,
      successId,
      updates
    );

    return response as unknown as Success;
  }

  async delete(successId: string): Promise<void> {
    await databases.deleteDocument(
      DATABASE_ID,
      TABLES.SUCCESSES,
      successId
    );
  }
}
