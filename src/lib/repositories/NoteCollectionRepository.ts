import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { NoteCollection } from '@/types/note';
import { INoteCollectionRepository } from './interfaces/INoteCollectionRepository';
import { Query, ID } from 'appwrite';

/**
 * NoteCollection Repository - Appwrite Implementation
 * Handles many-to-many relationships between notes and collections
 */
export class NoteCollectionRepository implements INoteCollectionRepository {
  async findByCollectionId(collectionId: string, userId: string): Promise<NoteCollection[]> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      [
        Query.equal('collection_id', collectionId),
        Query.equal('user_id', userId),
        Query.orderAsc('display_order')
      ]
    );

    return response.documents as unknown as NoteCollection[];
  }

  async findByNoteId(noteId: string, userId: string): Promise<NoteCollection[]> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      [
        Query.equal('note_id', noteId),
        Query.equal('user_id', userId)
      ]
    );

    return response.documents as unknown as NoteCollection[];
  }

  async exists(noteId: string, collectionId: string): Promise<boolean> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      [
        Query.equal('note_id', noteId),
        Query.equal('collection_id', collectionId),
        Query.limit(1)
      ]
    );

    return response.total > 0;
  }

  async getMaxDisplayOrder(collectionId: string): Promise<number> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      [
        Query.equal('collection_id', collectionId),
        Query.orderDesc('display_order'),
        Query.limit(1)
      ]
    );

    if (response.documents.length === 0) {
      return -1; // No notes in collection yet
    }

    const noteCollection = response.documents[0] as unknown as NoteCollection;
    return noteCollection.display_order ?? 0;
  }

  async countNotesInCollection(collectionId: string): Promise<number> {
    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      [
        Query.equal('collection_id', collectionId),
        Query.limit(1)
      ]
    );

    return response.total;
  }

  async create(data: {
    note_id: string;
    collection_id: string;
    user_id: string;
    display_order: number;
    added_at?: string;
  }): Promise<NoteCollection> {
    const response = await databases.createDocument(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      ID.unique(),
      {
        ...data,
        added_at: data.added_at || new Date().toISOString()
      }
    );

    return response as unknown as NoteCollection;
  }

  async updateDisplayOrder(noteCollectionId: string, displayOrder: number): Promise<NoteCollection> {
    const response = await databases.updateDocument(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      noteCollectionId,
      { display_order: displayOrder }
    );

    return response as unknown as NoteCollection;
  }

  async delete(noteId: string, collectionId: string): Promise<void> {
    // Find the relationship first
    const relationships = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      [
        Query.equal('note_id', noteId),
        Query.equal('collection_id', collectionId),
        Query.limit(1)
      ]
    );

    if (relationships.documents.length > 0) {
      await databases.deleteDocument(
        DATABASE_ID,
        TABLES.NOTE_COLLECTIONS,
        relationships.documents[0].$id
      );
    }
  }

  async deleteByNoteId(noteId: string): Promise<void> {
    const relationships = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      [Query.equal('note_id', noteId)]
    );

    // Delete all relationships
    await Promise.all(
      relationships.documents.map(doc =>
        databases.deleteDocument(DATABASE_ID, TABLES.NOTE_COLLECTIONS, doc.$id)
      )
    );
  }

  async deleteByCollectionId(collectionId: string): Promise<void> {
    const relationships = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTE_COLLECTIONS,
      [Query.equal('collection_id', collectionId)]
    );

    // Delete all relationships
    await Promise.all(
      relationships.documents.map(doc =>
        databases.deleteDocument(DATABASE_ID, TABLES.NOTE_COLLECTIONS, doc.$id)
      )
    );
  }
}
