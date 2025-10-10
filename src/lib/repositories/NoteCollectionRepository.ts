import { supabase, TABLES } from '@/lib/supabase';
import { NoteCollection } from '@/types/note';
import { INoteCollectionRepository } from './interfaces/INoteCollectionRepository';

/**
 * NoteCollection Repository - Supabase Implementation
 * Handles many-to-many relationships between notes and collections
 */
export class NoteCollectionRepository implements INoteCollectionRepository {
  async findByCollectionId(collectionId: string, userId: string): Promise<NoteCollection[]> {
    const { data, error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .select('*')
      .eq('collection_id', collectionId)
      .eq('user_id', userId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data as NoteCollection[];
  }

  async findByNoteId(noteId: string, userId: string): Promise<NoteCollection[]> {
    const { data, error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .select('*')
      .eq('note_id', noteId)
      .eq('user_id', userId);

    if (error) throw error;
    return data as NoteCollection[];
  }

  async exists(noteId: string, collectionId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .select('id')
      .eq('note_id', noteId)
      .eq('collection_id', collectionId)
      .limit(1);

    if (error) throw error;
    return (data?.length ?? 0) > 0;
  }

  async getMaxDisplayOrder(collectionId: string): Promise<number> {
    const { data, error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .select('display_order')
      .eq('collection_id', collectionId)
      .order('display_order', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return -1; // No notes in collection yet
    }

    return data[0].display_order ?? 0;
  }

  async countNotesInCollection(collectionId: string): Promise<number> {
    const { count, error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .select('*', { count: 'exact', head: true })
      .eq('collection_id', collectionId);

    if (error) throw error;
    return count ?? 0;
  }

  async create(data: {
    note_id: string;
    collection_id: string;
    user_id: string;
    display_order: number;
    added_at?: string;
  }): Promise<NoteCollection> {
    const { data: noteCollection, error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .insert({
        ...data,
        added_at: data.added_at || new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return noteCollection as NoteCollection;
  }

  async updateDisplayOrder(noteCollectionId: string, displayOrder: number): Promise<NoteCollection> {
    const { data, error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .update({ display_order: displayOrder })
      .eq('id', noteCollectionId)
      .select()
      .single();

    if (error) throw error;
    return data as NoteCollection;
  }

  async delete(noteId: string, collectionId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .delete()
      .eq('note_id', noteId)
      .eq('collection_id', collectionId);

    if (error) throw error;
  }

  async deleteByNoteId(noteId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .delete()
      .eq('note_id', noteId);

    if (error) throw error;
  }

  async deleteByCollectionId(collectionId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.NOTE_COLLECTIONS)
      .delete()
      .eq('collection_id', collectionId);

    if (error) throw error;
  }
}
