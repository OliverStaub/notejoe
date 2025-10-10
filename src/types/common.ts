/**
 * Base interface for all items that can be added to notejoe
 * This provides common fields shared across Tasks, Successes, and future item types (e.g., Notes)
 *
 * Uses Supabase naming conventions (id, created_at, updated_at)
 */
export interface NotejoeItem {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
}
