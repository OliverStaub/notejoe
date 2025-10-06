import { NoteCollection } from '@/types/note';

/**
 * Interface for NoteCollection repository
 * Handles many-to-many relationships between notes and collections
 */
export interface INoteCollectionRepository {
  /**
   * Find all note-collection relationships for a specific collection
   * @param collectionId - Collection ID
   * @param userId - User ID for security
   */
  findByCollectionId(collectionId: string, userId: string): Promise<NoteCollection[]>;

  /**
   * Find all collections that a note belongs to
   * @param noteId - Note ID
   * @param userId - User ID for security
   */
  findByNoteId(noteId: string, userId: string): Promise<NoteCollection[]>;

  /**
   * Check if a note is already in a collection
   * @param noteId - Note ID
   * @param collectionId - Collection ID
   */
  exists(noteId: string, collectionId: string): Promise<boolean>;

  /**
   * Get the highest display_order in a collection
   * Used to calculate next order when adding notes
   */
  getMaxDisplayOrder(collectionId: string): Promise<number>;

  /**
   * Count notes in a collection
   * @param collectionId - Collection ID
   */
  countNotesInCollection(collectionId: string): Promise<number>;

  /**
   * Add a note to a collection
   */
  create(data: {
    note_id: string;
    collection_id: string;
    user_id: string;
    display_order: number;
    added_at?: string;
  }): Promise<NoteCollection>;

  /**
   * Update display_order for a note-collection relationship
   */
  updateDisplayOrder(noteCollectionId: string, displayOrder: number): Promise<NoteCollection>;

  /**
   * Remove a note from a collection
   * @param noteId - Note ID
   * @param collectionId - Collection ID
   */
  delete(noteId: string, collectionId: string): Promise<void>;

  /**
   * Delete all note-collection relationships for a note
   * Used when deleting a note
   */
  deleteByNoteId(noteId: string): Promise<void>;

  /**
   * Delete all note-collection relationships for a collection
   * Used when deleting a collection
   */
  deleteByCollectionId(collectionId: string): Promise<void>;
}
