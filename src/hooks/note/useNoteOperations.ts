import { useState, useCallback, useMemo } from 'react';
import { Note } from '@/types/note';
import { useAuth } from '@/contexts/AuthContext';
import { NoteService, CreateNoteData } from '@/lib/services';
import { NoteRepository, NoteCollectionRepository } from '@/lib/repositories';

/**
 * Hook for note operations
 * Uses NoteService for business logic (3-layer architecture)
 */
export function useNoteOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Initialize service layer (only once per hook instance)
  const noteService = useMemo(() => {
    const noteRepo = new NoteRepository();
    const noteCollectionRepo = new NoteCollectionRepository();
    return new NoteService(noteRepo, noteCollectionRepo);
  }, []);

  const fetchNotes = useCallback(async (): Promise<Note[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await noteService.getUserNotes(user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch notes';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // noteService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchNotesByCollection = useCallback(async (collectionId: string): Promise<Note[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await noteService.getNotesByCollection(collectionId, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch notes';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // noteService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const getNoteCollections = useCallback(async (noteId: string): Promise<string[]> => {
    try {
      if (!user) {
        throw new Error('User not authenticated');
      }

      return await noteService.getNoteCollections(noteId, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch note collections';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
    // noteService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const createNote = useCallback(async (
    noteData: CreateNoteData,
    collectionIds?: string[]
  ): Promise<Note> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await noteService.createNote(noteData, user.$id, collectionIds);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create note';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // noteService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const updateNote = useCallback(async (noteId: string, updates: Partial<Note>): Promise<Note> => {
    try {
      setLoading(true);
      setError(null);

      return await noteService.updateNote(noteId, updates);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update note';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // noteService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const deleteNote = useCallback(async (noteId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await noteService.deleteNote(noteId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete note';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // noteService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addNoteToCollections = useCallback(async (
    noteId: string,
    collectionIds: string[]
  ): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      await noteService.addNoteToCollections(noteId, collectionIds, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add note to collections';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // noteService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const removeNoteFromCollection = useCallback(async (
    noteId: string,
    collectionId: string
  ): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await noteService.removeNoteFromCollection(noteId, collectionId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove note from collection';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
    // noteService is stable (useMemo with no deps), safe to omit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    loading,
    error,
    fetchNotes,
    fetchNotesByCollection,
    getNoteCollections,
    createNote,
    updateNote,
    deleteNote,
    addNoteToCollections,
    removeNoteFromCollection,
  };
}
