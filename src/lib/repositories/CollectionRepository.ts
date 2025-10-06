import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { Collection } from '@/types/collection';
import { ICollectionRepository } from './interfaces/ICollectionRepository';
import { Query, ID } from 'appwrite';

/**
 * Collection Repository - Appwrite Implementation
 * Handles all database operations for collections
 */
export class CollectionRepository implements ICollectionRepository {
  async findById(collectionId: string): Promise<Collection> {
    const response = await databases.getDocument(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      collectionId
    );
    return response as unknown as Collection;
  }

  async findByUserId(userId: string): Promise<Collection[]> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      [
        Query.equal('user_id', userId),
        Query.orderAsc('display_order')
      ]
    );

    return response.documents as unknown as Collection[];
  }

  async findSystemCollection(
    userId: string,
    key: 'backlog' | 'this_sprint' | 'success' | 'activity'
  ): Promise<Collection | null> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      [
        Query.equal('user_id', userId),
        Query.equal('collection_key', key),
        Query.limit(1)
      ]
    );

    if (response.documents.length === 0) {
      return null;
    }

    return response.documents[0] as unknown as Collection;
  }

  async findByParentId(parentId: string): Promise<Collection[]> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      [
        Query.equal('parent_id', parentId),
        Query.orderAsc('display_order')
      ]
    );

    return response.documents as unknown as Collection[];
  }

  async getMaxDisplayOrder(userId: string): Promise<number> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      [
        Query.equal('user_id', userId),
        Query.orderDesc('display_order'),
        Query.limit(1)
      ]
    );

    if (response.documents.length === 0) {
      return -1; // No collections yet
    }

    const collection = response.documents[0] as unknown as Collection;
    return collection.display_order ?? 0;
  }

  async hasCollections(userId: string): Promise<boolean> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      [
        Query.equal('user_id', userId),
        Query.limit(1)
      ]
    );

    return response.total > 0;
  }

  async create(data: {
    name: string;
    user_id: string;
    collection_type: 'system' | 'user';
    collection_key?: 'backlog' | 'this_sprint' | 'success' | 'activity';
    display_order: number;
    parent_id?: string;
    color?: string;
    icon?: string;
    is_expanded: boolean;
  }): Promise<Collection> {
    const response = await databases.createDocument(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      ID.unique(),
      data
    );

    return response as unknown as Collection;
  }

  async update(collectionId: string, updates: Partial<Collection>): Promise<Collection> {
    const response = await databases.updateDocument(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      collectionId,
      updates
    );

    return response as unknown as Collection;
  }

  async delete(collectionId: string): Promise<void> {
    await databases.deleteDocument(
      DATABASE_ID,
      TABLES.COLLECTIONS,
      collectionId
    );
  }
}
