export interface Task {
  $id: string;
  title: string;
  description?: string;
  estimatedTime: number; // Minutes
  deadline: string; // ISO date string  
  tags?: string;
  state: 'new' | 'done';
  $createdAt: string;
  $updatedAt: string;
}
