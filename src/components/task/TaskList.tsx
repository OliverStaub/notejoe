'use client';

import { useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { Task } from '@/types/task';
import { TaskItem } from './TaskItem';
import { useTaskOperations } from '@/hooks';
import { useCollections } from '@/hooks/useCollections';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface TaskListProps {
  onEditTask?: (task: Task) => void;
  selectedCollectionId?: string;
}

export interface TaskListRef {
  getTasks: () => Task[];
  reorderTasks: (taskIds: string[]) => Promise<void>;
}

/**
 * Main task list component
 * Displays all active tasks in a clean list format with drag and drop reordering
 */
export const TaskList = forwardRef<TaskListRef, TaskListProps>(function TaskList(
  { onEditTask, selectedCollectionId },
  ref
) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { loading, error, fetchTasksByCollection, markTaskAsDone } = useTaskOperations();
  const { reorderTasksInCollection } = useCollections();

  // Expose methods to parent
  useImperativeHandle(ref, () => ({
    getTasks: () => tasks,
    reorderTasks: async (taskIds: string[]) => {
      const taskMap = new Map(tasks.map(t => [t.$id, t]));
      const newTasks = taskIds.map(id => taskMap.get(id)).filter((t): t is Task => t !== undefined);
      setTasks(newTasks);

      if (selectedCollectionId) {
        await reorderTasksInCollection(selectedCollectionId, taskIds);
      }
    },
  }), [tasks, selectedCollectionId, reorderTasksInCollection]);

  useEffect(() => {
    loadTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCollectionId]);

  /**
   * Load tasks from the database
   */
  const loadTasks = async () => {
    // Don't load if no collection is selected
    if (!selectedCollectionId) {
      setTasks([]);
      return;
    }
    
    try {
      const activeTasks = await fetchTasksByCollection(selectedCollectionId);
      setTasks(activeTasks);
    } catch (err) {
      // Error is already handled in the hook
      console.error('Failed to load tasks:', err);
    }
  };

  /**
   * Handle marking a task as complete
   */
  const handleMarkComplete = async (taskId: string) => {
    try {
      await markTaskAsDone(taskId);
      // Remove the task from local state immediately for better UX
      setTasks(prevTasks => prevTasks.filter(task => task.$id !== taskId));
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

  // Loading state
  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="text-muted-foreground">Loading tasks...</div>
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
  if (tasks.length === 0) {
    return (
      <div className="text-center text-muted-foreground py-8">
        {selectedCollectionId 
          ? 'No tasks in this collection'
          : 'Select a collection to view tasks'
        }
      </div>
    );
  }

  // Task list
  return (
    <SortableContext
      items={tasks.map(task => task.$id)}
      strategy={verticalListSortingStrategy}
    >
      <div className="divide-y divide-border" role="list">
        {tasks.map((task) => (
          <TaskItem
            key={task.$id}
            task={task}
            onMarkComplete={handleMarkComplete}
            onEdit={handleEditTask}
          />
        ))}
      </div>
    </SortableContext>
  );
});
