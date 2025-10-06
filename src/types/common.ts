/**
 * Base interface for all items that can be added to notejoe
 * This provides common fields shared across Tasks, Successes, and future item types (e.g., Notes)
 */
export interface NotejoeItem {
  $id: string;
  user_id: string;
  $createdAt: string;
  $updatedAt: string;
}
