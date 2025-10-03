import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { TaskCollection } from '@/types/collection';
import { ITaskCollectionRepository } from './interfaces/ITaskCollectionRepository';
import { Query, ID } from 'appwrite';

/**
 * TaskCollection Repository - Appwrite Implementation
 * Handles many-to-many relationships between tasks and collections
 */
export class TaskCollectionRepository implements ITaskCollectionRepository {
  async findByCollectionId(collectionId: string, userId: string): Promise<TaskCollection[]> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      [
        Query.equal('collection_id', collectionId),
        Query.equal('user_id', userId),
        Query.orderAsc('display_order')
      ]
    );

    return response.documents as unknown as TaskCollection[];
  }

  async findByTaskId(taskId: string, userId: string): Promise<TaskCollection[]> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      [
        Query.equal('task_id', taskId),
        Query.equal('user_id', userId)
      ]
    );

    return response.documents as unknown as TaskCollection[];
  }

  async exists(taskId: string, collectionId: string): Promise<boolean> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      [
        Query.equal('task_id', taskId),
        Query.equal('collection_id', collectionId),
        Query.limit(1)
      ]
    );

    return response.total > 0;
  }

  async getMaxDisplayOrder(collectionId: string): Promise<number> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      [
        Query.equal('collection_id', collectionId),
        Query.orderDesc('display_order'),
        Query.limit(1)
      ]
    );

    if (response.documents.length === 0) {
      return -1; // No tasks in collection yet
    }

    const taskCollection = response.documents[0] as unknown as TaskCollection;
    return taskCollection.display_order ?? 0;
  }

  async countTasksInCollection(collectionId: string): Promise<number> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      [
        Query.equal('collection_id', collectionId),
        Query.limit(1)
      ]
    );

    return response.total;
  }

  async create(data: {
    task_id: string;
    collection_id: string;
    user_id: string;
    display_order: number;
    added_at?: string;
  }): Promise<TaskCollection> {
    const response = await databases.createDocument(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      ID.unique(),
      {
        ...data,
        added_at: data.added_at || new Date().toISOString()
      }
    );

    return response as unknown as TaskCollection;
  }

  async updateDisplayOrder(taskCollectionId: string, displayOrder: number): Promise<TaskCollection> {
    const response = await databases.updateDocument(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      taskCollectionId,
      { display_order: displayOrder }
    );

    return response as unknown as TaskCollection;
  }

  async delete(taskId: string, collectionId: string): Promise<void> {
    // Find the relationship first
    const relationships = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      [
        Query.equal('task_id', taskId),
        Query.equal('collection_id', collectionId),
        Query.limit(1)
      ]
    );

    if (relationships.documents.length > 0) {
      await databases.deleteDocument(
        DATABASE_ID,
        TABLES.TASK_COLLECTIONS,
        relationships.documents[0].$id
      );
    }
  }

  async deleteByTaskId(taskId: string): Promise<void> {
    const relationships = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      [Query.equal('task_id', taskId)]
    );

    // Delete all relationships
    await Promise.all(
      relationships.documents.map(doc =>
        databases.deleteDocument(DATABASE_ID, TABLES.TASK_COLLECTIONS, doc.$id)
      )
    );
  }

  async deleteByCollectionId(collectionId: string): Promise<void> {
    const relationships = await databases.listDocuments(
      DATABASE_ID,
      TABLES.TASK_COLLECTIONS,
      [Query.equal('collection_id', collectionId)]
    );

    // Delete all relationships
    await Promise.all(
      relationships.documents.map(doc =>
        databases.deleteDocument(DATABASE_ID, TABLES.TASK_COLLECTIONS, doc.$id)
      )
    );
  }
}
