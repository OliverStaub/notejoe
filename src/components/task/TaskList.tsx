'use client';

import { useEffect, useState } from 'react';
import { Task } from '@/types/task';
import { TaskItem } from './TaskItem';
import { useTaskOperations } from '@/hooks';
import { useCollections } from '@/hooks/useCollections';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface TaskListProps {
  onEditTask?: (task: Task) => void;
  selectedCollectionId?: string;
}

/**
 * Main task list component
 * Displays all active tasks in a clean list format with drag and drop reordering
 */
export function TaskList({ onEditTask, selectedCollectionId }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { loading, error, fetchTasksByCollection, markTaskAsDone } = useTaskOperations();
  const { reorderTasksInCollection } = useCollections();
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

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

  /**
   * Handle drag end - reorder tasks within collection
   */
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id || !selectedCollectionId) {
      return;
    }

    const oldIndex = tasks.findIndex((task) => task.$id === active.id);
    const newIndex = tasks.findIndex((task) => task.$id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    // Update local state immediately for smooth UX
    const newTasks = arrayMove(tasks, oldIndex, newIndex);
    setTasks(newTasks);

    try {
      // Reorder tasks in the collection using the service layer
      const taskIds = newTasks.map(task => task.$id);
      await reorderTasksInCollection(selectedCollectionId, taskIds);
    } catch (error) {
      console.error('Error reordering tasks:', error);
      // Reload tasks to sync with server state
      loadTasks();
      alert('Failed to reorder tasks. Please try again.');
    }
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
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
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
    </DndContext>
  );
}
