import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { Activity } from '@/types/activity';
import { IActivityRepository } from './interfaces/IActivityRepository';
import { Query } from 'appwrite';

/**
 * Activity Repository - Appwrite Implementation
 * Handles all database operations for activities
 */
export class ActivityRepository implements IActivityRepository {
  async findById(activityId: string): Promise<Activity> {
    const response = await databases.getDocument(
      DATABASE_ID,
      TABLES.ACTIVITIES,
      activityId
    );
    return response as unknown as Activity;
  }

  async findByUserId(userId: string): Promise<Activity[]> {
    const queries = [
      Query.equal('user_id', userId),
      Query.orderAsc('display_order')
    ];

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.ACTIVITIES,
      queries
    );

    return response.documents as unknown as Activity[];
  }

  async getMaxDisplayOrder(userId: string): Promise<number> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.ACTIVITIES,
      [
        Query.equal('user_id', userId),
        Query.orderDesc('display_order'),
        Query.limit(1)
      ]
    );

    if (response.documents.length === 0) {
      return -1; // No activities yet, next order will be 0
    }

    const activity = response.documents[0] as unknown as Activity;
    return activity.display_order ?? 0;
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
    const response = await databases.createDocument(
      DATABASE_ID,
      TABLES.ACTIVITIES,
      'unique()',
      data
    );

    return response as unknown as Activity;
  }

  async update(activityId: string, updates: Partial<Activity>): Promise<Activity> {
    const response = await databases.updateDocument(
      DATABASE_ID,
      TABLES.ACTIVITIES,
      activityId,
      updates
    );

    return response as unknown as Activity;
  }

  async delete(activityId: string): Promise<void> {
    await databases.deleteDocument(
      DATABASE_ID,
      TABLES.ACTIVITIES,
      activityId
    );
  }

  async updateDisplayOrder(activityId: string, displayOrder: number): Promise<void> {
    await databases.updateDocument(
      DATABASE_ID,
      TABLES.ACTIVITIES,
      activityId,
      { display_order: displayOrder }
    );
  }
}
