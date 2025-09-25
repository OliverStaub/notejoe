export interface Task {
  $id: string;
  title: string;
  description?: string;
  estimatedTime: number; // Minutes
  deadline: string; // Date string (YYYY-MM-DD)
  tags?: string;
  state: 'new' | 'done';
  userId: string; // ID of the user who created this task
  order: number; // Order for drag and drop sorting
  $createdAt: string;
  $updatedAt: string;
}
