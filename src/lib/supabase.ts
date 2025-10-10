import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/supabase';

// Validate environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    "Missing Supabase environment variables. Please check your .env file."
  );
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Table names for queries
export const TABLES = {
  TASKS: "tasks",
  COLLECTIONS: "collections",
  TASK_COLLECTIONS: "task_collections",
  SUCCESSES: "successes",
  NOTES: "notes",
  NOTE_COLLECTIONS: "note_collections",
  ACTIVITIES: "activities",
  ACTIVITY_PLANS: "activity_plans"
} as const;

// Alias for backward compatibility and semantic meaning
export const COLLECTIONS = TABLES;
