import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { ActivityPlan } from '@/types/activity';
import { IActivityPlanRepository } from './interfaces/IActivityPlanRepository';
import { Query } from 'appwrite';

/**
 * Activity Plan Repository - Appwrite Implementation
 * Handles all database operations for activity plans
 */
export class ActivityPlanRepository implements IActivityPlanRepository {
  async findByUserAndDate(userId: string, date: string): Promise<ActivityPlan[]> {
    // Extract just the date part (YYYY-MM-DD) for comparison
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const queries = [
      Query.equal('user_id', userId),
      Query.greaterThanEqual('planned_date', startOfDay.toISOString()),
      Query.lessThanEqual('planned_date', endOfDay.toISOString())
    ];

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.ACTIVITY_PLANS,
      queries
    );

    return response.documents as unknown as ActivityPlan[];
  }

  async findByActivityId(activityId: string): Promise<ActivityPlan[]> {
    const queries = [
      Query.equal('activity_id', activityId),
      Query.orderAsc('planned_date')
    ];

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.ACTIVITY_PLANS,
      queries
    );

    return response.documents as unknown as ActivityPlan[];
  }

  async findByUserId(userId: string): Promise<ActivityPlan[]> {
    const queries = [
      Query.equal('user_id', userId),
      Query.orderAsc('planned_date')
    ];

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.ACTIVITY_PLANS,
      queries
    );

    return response.documents as unknown as ActivityPlan[];
  }

  async create(data: {
    activity_id: string;
    planned_date: string;
    user_id: string;
  }): Promise<ActivityPlan> {
    const response = await databases.createDocument(
      DATABASE_ID,
      TABLES.ACTIVITY_PLANS,
      'unique()',
      data
    );

    return response as unknown as ActivityPlan;
  }

  async delete(planId: string): Promise<void> {
    await databases.deleteDocument(
      DATABASE_ID,
      TABLES.ACTIVITY_PLANS,
      planId
    );
  }

  async deleteByActivityAndDate(activityId: string, date: string): Promise<void> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const queries = [
      Query.equal('activity_id', activityId),
      Query.greaterThanEqual('planned_date', startOfDay.toISOString()),
      Query.lessThanEqual('planned_date', endOfDay.toISOString())
    ];

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.ACTIVITY_PLANS,
      queries
    );

    // Delete all matching plans
    await Promise.all(
      response.documents.map(doc => this.delete(doc.$id))
    );
  }

  async exists(activityId: string, date: string): Promise<boolean> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const queries = [
      Query.equal('activity_id', activityId),
      Query.greaterThanEqual('planned_date', startOfDay.toISOString()),
      Query.lessThanEqual('planned_date', endOfDay.toISOString()),
      Query.limit(1)
    ];

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.ACTIVITY_PLANS,
      queries
    );

    return response.documents.length > 0;
  }
}
