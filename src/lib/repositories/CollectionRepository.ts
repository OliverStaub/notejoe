import { supabase, TABLES } from '@/lib/supabase';
import { Collection } from '@/types/collection';
import { ICollectionRepository } from './interfaces/ICollectionRepository';

/**
 * Collection Repository - Supabase Implementation
 * Handles all database operations for collections
 */
export class CollectionRepository implements ICollectionRepository {
  async findById(collectionId: string): Promise<Collection> {
    const { data, error } = await supabase
      .from(TABLES.COLLECTIONS)
      .select('*')
      .eq('id', collectionId)
      .single();

    if (error) throw error;
    return data as Collection;
  }

  async findByUserId(userId: string): Promise<Collection[]> {
    const { data, error } = await supabase
      .from(TABLES.COLLECTIONS)
      .select('*')
      .eq('user_id', userId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data as Collection[];
  }

  async findSystemCollection(
    userId: string,
    key: 'backlog' | 'this_sprint' | 'success' | 'activity'
  ): Promise<Collection | null> {
    const { data, error } = await supabase
      .from(TABLES.COLLECTIONS)
      .select('*')
      .eq('user_id', userId)
      .eq('collection_key', key)
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return null;
    }

    return data[0] as Collection;
  }

  async findByParentId(parentId: string): Promise<Collection[]> {
    const { data, error } = await supabase
      .from(TABLES.COLLECTIONS)
      .select('*')
      .eq('parent_id', parentId)
      .order('display_order', { ascending: true });

    if (error) throw error;
    return data as Collection[];
  }

  async getMaxDisplayOrder(userId: string): Promise<number> {
    const { data, error } = await supabase
      .from(TABLES.COLLECTIONS)
      .select('display_order')
      .eq('user_id', userId)
      .order('display_order', { ascending: false })
      .limit(1);

    if (error) throw error;

    if (!data || data.length === 0) {
      return -1; // No collections yet
    }

    return data[0].display_order ?? 0;
  }

  async hasCollections(userId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from(TABLES.COLLECTIONS)
      .select('id')
      .eq('user_id', userId)
      .limit(1);

    if (error) throw error;
    return (data?.length ?? 0) > 0;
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
    const { data: collection, error } = await supabase
      .from(TABLES.COLLECTIONS)
      .insert(data)
      .select()
      .single();

    if (error) throw error;
    return collection as Collection;
  }

  async update(collectionId: string, updates: Partial<Collection>): Promise<Collection> {
    const { data, error } = await supabase
      .from(TABLES.COLLECTIONS)
      .update(updates)
      .eq('id', collectionId)
      .select()
      .single();

    if (error) throw error;
    return data as Collection;
  }

  async delete(collectionId: string): Promise<void> {
    const { error } = await supabase
      .from(TABLES.COLLECTIONS)
      .delete()
      .eq('id', collectionId);

    if (error) throw error;
  }
}
