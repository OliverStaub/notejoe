import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { Note } from '@/types/note';
import { INoteRepository } from './interfaces/INoteRepository';
import { Query } from 'appwrite';

/**
 * Note Repository - Appwrite Implementation
 * Handles all database operations for notes
 */
export class NoteRepository implements INoteRepository {
  async findById(noteId: string): Promise<Note> {
    const response = await databases.getDocument(
      DATABASE_ID,
      TABLES.NOTES,
      noteId
    );
    return response as unknown as Note;
  }

  async findByUser(userId: string): Promise<Note[]> {
    const queries = [
      Query.equal('user_id', userId),
      Query.orderDesc('$createdAt')
    ];

    const response = await databases.listDocuments(
      DATABASE_ID,
      TABLES.NOTES,
      queries
    );

    return response.documents as unknown as Note[];
  }

  async create(data: {
    content: string;
    user_id: string;
  }): Promise<Note> {
    const response = await databases.createDocument(
      DATABASE_ID,
      TABLES.NOTES,
      'unique()',
      data
    );

    return response as unknown as Note;
  }

  async update(noteId: string, updates: Partial<Note>): Promise<Note> {
    const response = await databases.updateDocument(
      DATABASE_ID,
      TABLES.NOTES,
      noteId,
      updates
    );

    return response as unknown as Note;
  }

  async delete(noteId: string): Promise<void> {
    await databases.deleteDocument(
      DATABASE_ID,
      TABLES.NOTES,
      noteId
    );
  }
}
