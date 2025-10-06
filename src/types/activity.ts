import { NotejoeItem } from './common';

export interface Activity extends NotejoeItem {
  title: string;
  description?: string; // Optional description
  location?: string; // Optional location (e.g., "Central Park", "Home")
  persons?: string; // Comma-separated string of persons (e.g., "John, Sarah")
  tags?: string; // Comma-separated string, same as tasks
  display_order: number; // For drag and drop sorting
}

export interface ActivityPlan {
  $id: string;
  activity_id: string;
  planned_date: string; // ISO date string
  user_id: string;
  $createdAt: string;
  $updatedAt: string;
}

// Helper type for activity with its planned dates
export interface ActivityWithPlans extends Activity {
  plans?: ActivityPlan[];
}
