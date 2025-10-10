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
