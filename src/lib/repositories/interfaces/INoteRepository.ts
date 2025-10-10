import { Note } from '@/types/note';

/**
 * Interface for Note repository
 * Handles all database operations for notes
 */
export interface INoteRepository {
  /**
   * Find a note by its ID
   */
  findById(noteId: string): Promise<Note>;

  /**
   * Find all notes for a user
   * @param userId - User ID
   */
  findByUser(userId: string): Promise<Note[]>;

  /**
   * Create a new note
   */
  create(data: {
    content: string;
    user_id: string;
  }): Promise<Note>;

  /**
   * Update an existing note
   */
  update(noteId: string, updates: Partial<Note>): Promise<Note>;

  /**
   * Delete a note
   */
  delete(noteId: string): Promise<void>;
}
