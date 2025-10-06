import { NotejoeItem } from './common';

export interface Note extends NotejoeItem {
  content: string; // Markdown content
}

export interface NoteCollection {
  $id: string;
  note_id: string;
  collection_id: string;
  display_order: number;
  user_id: string;
  added_at?: string;
  $createdAt: string;
  $updatedAt: string;
}

// Helper type for note with its position in a specific collection
export interface NoteInCollection {
  note_id: string;
  collection_id: string;
  display_order: number;
}
