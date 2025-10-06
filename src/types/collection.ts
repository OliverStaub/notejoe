export interface Collection {
  $id: string;
  name: string;
  user_id: string;
  parent_id?: string;
  collection_type: 'system' | 'user';
  collection_key?: 'backlog' | 'this_sprint' | 'success' | 'activity';
  display_order: number;
  color?: string;
  icon?: string;
  is_expanded: boolean;
  $createdAt: string;
  $updatedAt: string;
}

export interface TaskCollection {
  $id: string;
  task_id: string;
  collection_id: string;
  display_order: number;
  user_id: string;
  added_at?: string;
  $createdAt: string;
  $updatedAt: string;
}

// Helper type for collection with its subcollections
export interface CollectionWithChildren extends Collection {
  children?: Collection[];
}

// Helper type for task with its position in a specific collection
export interface TaskInCollection {
  task_id: string;
  collection_id: string;
  display_order: number;
}
