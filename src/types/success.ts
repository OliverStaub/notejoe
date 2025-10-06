import { NotejoeItem } from './common';

export interface Success extends NotejoeItem {
  title: string;
  tags?: string; // Comma-separated string, same as tasks
  success_date: string; // Date string (ISO format) - the date this success occurred
  display_order: number; // For drag and drop sorting within a day
}
