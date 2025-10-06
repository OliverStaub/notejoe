'use client';

import { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { Task } from '@/types/task';
import { Note } from '@/types/note';
import { TaskItem } from './TaskItem';
import { NoteItem } from '@/components/note/NoteItem';
import { useTaskOperations } from '@/hooks';
import { useNoteOperations } from '@/hooks/note/useNoteOperations';
import { useAuth } from '@/contexts/AuthContext';
import { TaskCollectionRepository, NoteCollectionRepository } from '@/lib/repositories';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

// Union type for collection items
type CollectionItem =
  | { type: 'task'; data: Task; id: string; displayOrder: number }
  | { type: 'note'; data: Note; id: string; displayOrder: number };

interface TaskListProps {
  onEditTask?: (task: Task) => void;
  onEditNote?: (note: Note) => void;
  selectedCollectionId?: string;
}

export interface TaskListRef {
  getTasks: () => Task[];
  reorderTasks: (taskIds: string[]) => Promise<void>;
}

/**
 * Main collection item list component
 * Displays tasks and notes mixed together with drag and drop reordering
 */
export const TaskList = forwardRef<TaskListRef, TaskListProps>(function TaskList(
  { onEditTask, onEditNote, selectedCollectionId },
  ref
) {
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { user } = useAuth();
  const { fetchTasksByCollection, markTaskAsDone } = useTaskOperations();
  const { fetchNotesByCollection, deleteNote } = useNoteOperations();

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    getTasks: () => items.filter(i => i.type === 'task').map(i => i.data as Task),
    reorderTasks: async (itemIds: string[]) => {
      // Reorder items optimistically
      const itemMap = new Map(items.map(i => [i.id, i]));
      const newItems = itemIds.map(id => itemMap.get(id)).filter((i): i is CollectionItem => i !== undefined);
      setItems(newItems);

      // Update display_order in database for both tasks and notes
      if (selectedCollectionId && user) {
        const taskCollectionRepo = new TaskCollectionRepository();
        const noteCollectionRepo = new NoteCollectionRepository();

        const taskPromises: Promise<unknown>[] = [];
        const notePromises: Promise<unknown>[] = [];

        // Get all task-collection and note-collection relationships
        const taskCollections = await taskCollectionRepo.findByCollectionId(selectedCollectionId, user.$id);
        const noteCollections = await noteCollectionRepo.findByCollectionId(selectedCollectionId, user.$id);

        // Create maps for quick lookup
        const taskCollectionMap = new Map(taskCollections.map(tc => [tc.task_id, tc]));
        const noteCollectionMap = new Map(noteCollections.map(nc => [nc.note_id, nc]));

        // Update display_order for each item
        newItems.forEach((item, index) => {
          if (item.type === 'task') {
            const tc = taskCollectionMap.get(item.data.$id);
            if (tc) {
              taskPromises.push(taskCollectionRepo.updateDisplayOrder(tc.$id, index));
            }
          } else {
            const nc = noteCollectionMap.get(item.data.$id);
            if (nc) {
              notePromises.push(noteCollectionRepo.updateDisplayOrder(nc.$id, index));
            }
          }
        });

        await Promise.all([...taskPromises, ...notePromises]);
      }
    },
  }), [items, selectedCollectionId, user]);

  useEffect(() => {
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCollectionId]);

  /**
   * Load both tasks and notes from the database and merge them
   */
  const loadItems = async () => {
    // Don't load if no collection is selected
    if (!selectedCollectionId || !user) {
      setItems([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch both tasks and notes in parallel
      const [tasks, notes] = await Promise.all([
        fetchTasksByCollection(selectedCollectionId),
        fetchNotesByCollection(selectedCollectionId)
      ]);

      // Get display orders from junction tables
      const taskCollectionRepo = new TaskCollectionRepository();
      const noteCollectionRepo = new NoteCollectionRepository();

      const [taskCollections, noteCollections] = await Promise.all([
        taskCollectionRepo.findByCollectionId(selectedCollectionId, user.$id),
        noteCollectionRepo.findByCollectionId(selectedCollectionId, user.$id)
      ]);

      // Create maps for quick lookup
      const taskOrderMap = new Map(taskCollections.map(tc => [tc.task_id, tc.display_order]));
      const noteOrderMap = new Map(noteCollections.map(nc => [nc.note_id, nc.display_order]));

      // Convert to CollectionItem format
      const taskItems: CollectionItem[] = tasks.map(task => ({
        type: 'task' as const,
        data: task,
        id: `task-${task.$id}`,
        displayOrder: taskOrderMap.get(task.$id) ?? 0
      }));

      const noteItems: CollectionItem[] = notes.map(note => ({
        type: 'note' as const,
        data: note,
        id: `note-${note.$id}`,
        displayOrder: noteOrderMap.get(note.$id) ?? 0
      }));

      // Merge and sort by display_order
      const allItems = [...taskItems, ...noteItems].sort((a, b) => a.displayOrder - b.displayOrder);

      setItems(allItems);
    } catch (err) {
      console.error('Failed to load items:', err);
      setError(err instanceof Error ? err.message : 'Failed to load items');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle marking a task as complete
   */
  const handleMarkComplete = async (taskId: string) => {
    try {
      //Strip "task-" prefix to get actual task ID
      const actualTaskId = taskId.replace('task-', '');
      await markTaskAsDone(actualTaskId);
      // Remove the task from local state immediately for better UX
      setItems(prevItems => prevItems.filter(item => item.id !== taskId));
    } catch (err) {
      console.error('Error marking task as done:', err);
      alert('Failed to mark task as done. Please try again.');
    }
  };

  /**
   * Handle task editing
   */
  const handleEditTask = (task: Task) => {
    onEditTask?.(task);
  };

  /**
   * Handle note editing
   */
  const handleEditNote = (note: Note) => {
    onEditNote?.(note);
  };

  /**
   * Handle note deletion
   */
  const handleDeleteNote = async (noteId: string) => {
    try {
      await deleteNote(noteId);
      // Remove the note from local state immediately for better UX
      setItems(prevItems => prevItems.filter(item => item.id !== noteId));
    } catch (err) {
      console.error('Error deleting note:', err);
      alert('Failed to delete note. Please try again.');
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-500">Error: {error}</div>
      </div>
    );
  }

  // Empty state
  if (items.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        {selectedCollectionId
          ? 'No items in this collection'
          : 'Select a collection to view items'
        }
      </div>
    );
  }

  // Item list
  return (
    <SortableContext
      items={items.map(item => item.id)}
      strategy={verticalListSortingStrategy}
    >
      <div className="divide-y divide-border" role="list">
        {items.map((item) => (
          item.type === 'task' ? (
            <TaskItem
              key={item.id}
              task={item.data}
              onMarkComplete={handleMarkComplete}
              onEdit={handleEditTask}
            />
          ) : (
            <NoteItem
              key={item.id}
              note={item.data}
              onEdit={handleEditNote}
              onDelete={handleDeleteNote}
            />
          )
        ))}
      </div>
    </SortableContext>
  );
});
