import { supabase, TABLES } from '@/lib/supabase';
import { Note } from '@/types/note';
import { INoteRepository } from './interfaces/INoteRepository';

/**
 * Note Repository - Supabase Implementation
 * Handles all database operations for notes
 */
export class NoteRepository implements INoteRepository {
  async findById(noteId: string): Promise<Note> {
    const { data, error } = await supabase
      .from(TABLES.NOTES)
      .select('*')
      .eq('id', noteId)
      .single();

    if (error) throw error;
    return data as Note;
  }

  async findByUser(userId: string): Promise<Note[]> {
    const { data, error } = await supabase
      .from(TABLES.NOTES)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Note[];
  }

  async create(data: {
    content: string;
    user_id: string;
  }): Promise<Note> {
    const { data: note, error } = await supabase
      .from(TABLES.NOTES)
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return note as Note;
  }

  async update(noteId: string, updates: Partial<Note>): Promise<Note> {
    const { data, error } = await supabase
      .from(TABLES.NOTES)
      .update(updates)
      .eq('id', noteId)
      .select()
      .single();

    if (error) throw error;
    return data as Note;
  }

  async delete(noteId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.NOTES)
      .delete()
      .eq('id', noteId);

    if (error) throw error;
  }
}
