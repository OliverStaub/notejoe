export interface Task {
  $id: string;
  title: string;
  description?: string;
  estimatedTime: number; // Minutes
  deadline: string; // Date string (YYYY-MM-DD)
  tags?: string;
  state: 'new' | 'done';
  $createdAt: string;
  $updatedAt: string;
}
