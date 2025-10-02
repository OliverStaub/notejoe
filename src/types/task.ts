export interface Task {
  $id: string;
  title: string;
  description?: string;
  estimated_time: number; // Minutes
  deadline: string; // Date string (YYYY-MM-DD)
  tags?: string;
  state: 'new' | 'done';
  user_id: string; // ID of the user who created this task
  global_order: number; // Global order for drag and drop sorting
  $createdAt: string;
  $updatedAt: string;
}

// For backward compatibility during migration
export interface TaskOld {
  $id: string;
  title: string;
  description?: string;
  estimatedTime: number;
  deadline: string;
  tags?: string;
  state: 'new' | 'done';
  userId: string;
  order: number;
  $createdAt: string;
  $updatedAt: string;
}
