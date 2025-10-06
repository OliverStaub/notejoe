import { NotejoeItem } from './common';

export interface Task extends NotejoeItem {
  title: string;
  description?: string;
  estimated_time: number; // Minutes
  deadline: string; // Date string (YYYY-MM-DD)
  tags?: string;
  state: 'new' | 'done';
  global_order: number; // Global order for drag and drop sorting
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
