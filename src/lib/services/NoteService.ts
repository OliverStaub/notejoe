import { Note } from '@/types/note';
import { INoteRepository } from '../repositories/interfaces/INoteRepository';
import { INoteCollectionRepository } from '../repositories/interfaces/INoteCollectionRepository';

export interface CreateNoteData {
  content: string;
  collectionIds?: string[]; // Collections to add the note to
}

/**
 * Note Service - Business Logic Layer
 * Contains note-related business rules and orchestration
 */
export class NoteService {
  constructor(
    private noteRepo: INoteRepository,
    private noteCollectionRepo: INoteCollectionRepository
  ) {}

  /**
   * Get all notes for a user
   */
  async getUserNotes(userId: string): Promise<Note[]> {
    return this.noteRepo.findByUser(userId);
  }

  /**
   * Get notes in a specific collection
   * Business rule: Maintain display_order from note_collections
   */
  async getNotesByCollection(collectionId: string, userId: string): Promise<Note[]> {
    // Get note-collection relationships ordered by display_order
    const noteCollections = await this.noteCollectionRepo.findByCollectionId(
      collectionId,
      userId
    );

    if (noteCollections.length === 0) {
      return [];
    }

    // Get the actual notes
    const noteIds = noteCollections.map(nc => nc.note_id);
    const notes = await Promise.all(
      noteIds.map(noteId => this.noteRepo.findById(noteId))
    );

    // Sort notes by display_order from note_collections
    const noteMap = new Map(notes.map(note => [note.$id, note]));
    const orderedNotes = noteCollections
      .map(nc => noteMap.get(nc.note_id))
      .filter((note): note is Note => note !== undefined);

    return orderedNotes;
  }

  /**
   * Get collection IDs for a note
   */
  async getNoteCollections(noteId: string, userId: string): Promise<string[]> {
    const noteCollections = await this.noteCollectionRepo.findByNoteId(noteId, userId);
    return noteCollections.map(nc => nc.collection_id);
  }

  /**
   * Create a new note
   * Business rules:
   * - Content is required
   * - Can optionally be added to collections
   */
  async createNote(data: CreateNoteData, userId: string, collectionIds?: string[]): Promise<Note> {
    // Validate content
    if (!data.content || data.content.trim().length === 0) {
      throw new Error('Note content is required');
    }

    // Create note
    const note = await this.noteRepo.create({
      content: data.content,
      user_id: userId,
    });

    // Add to collections if specified
    if (collectionIds && collectionIds.length > 0) {
      await this.addNoteToCollections(note.$id, collectionIds, userId);
    }

    return note;
  }

  /**
   * Add a note to multiple collections
   * Business rule: Calculate next display_order for each collection
   */
  async addNoteToCollections(
    noteId: string,
    collectionIds: string[],
    userId: string
  ): Promise<void> {
    const promises = collectionIds.map(async (collectionId) => {
      // Check if already in collection
      const exists = await this.noteCollectionRepo.exists(noteId, collectionId);
      if (exists) {
        return; // Skip if already in collection
      }

      // Calculate next display_order for this collection
      const maxOrder = await this.noteCollectionRepo.getMaxDisplayOrder(collectionId);
      const nextOrder = maxOrder + 1;

      // Add note to collection
      await this.noteCollectionRepo.create({
        note_id: noteId,
        collection_id: collectionId,
        user_id: userId,
        display_order: nextOrder,
      });
    });

    await Promise.all(promises);
  }

  /**
   * Remove a note from a collection
   */
  async removeNoteFromCollection(noteId: string, collectionId: string): Promise<void> {
    await this.noteCollectionRepo.delete(noteId, collectionId);
  }

  /**
   * Update a note
   * Business rule: Validate content if it's being updated
   */
  async updateNote(noteId: string, updates: Partial<Note>): Promise<Note> {
    // Validate content if being updated
    if (updates.content !== undefined && updates.content.trim().length === 0) {
      throw new Error('Note content cannot be empty');
    }

    return this.noteRepo.update(noteId, updates);
  }

  /**
   * Delete a note
   * Business rule: Also delete all note-collection relationships
   */
  async deleteNote(noteId: string): Promise<void> {
    // First, remove from all collections
    await this.noteCollectionRepo.deleteByNoteId(noteId);

    // Then delete the note
    await this.noteRepo.delete(noteId);
  }

  /**
   * Reorder notes within a collection
   * Business rule: Update display_order for all notes in the collection
   */
  async reorderNotesInCollection(
    collectionId: string,
    userId: string,
    noteIds: string[]
  ): Promise<void> {
    // Get all note-collection relationships for this collection
    const noteCollections = await this.noteCollectionRepo.findByCollectionId(
      collectionId,
      userId
    );

    // Create a map of note_id to note-collection ID
    const ncMap = new Map(
      noteCollections.map(nc => [nc.note_id, nc.$id])
    );

    // Update display_order for each note
    const updates = noteIds.map((noteId, index) => {
      const ncId = ncMap.get(noteId);
      if (!ncId) {
        throw new Error(`Note ${noteId} not found in collection ${collectionId}`);
      }
      return this.noteCollectionRepo.updateDisplayOrder(ncId, index);
    });

    await Promise.all(updates);
  }
}
