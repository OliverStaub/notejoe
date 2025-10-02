'use client';

import { useEffect, useState } from 'react';
import { Task } from '@/types/task';
import { TaskItem } from './TaskItem';
import { useTaskOperations } from '@/hooks';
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
}

/**
 * Main task list component
 * Displays all active tasks in a clean list format with drag and drop reordering
 */
export function TaskList({ onEditTask }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { loading, error, fetchTasks, markTaskAsDone, updateTask } = useTaskOperations();
  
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
  }, []);

  /**
   * Load tasks from the database
   */
  const loadTasks = async () => {
    try {
      const activeTasks = await fetchTasks();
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
   * Handle drag end - reorder tasks
   */
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = tasks.findIndex((task) => task.$id === active.id);
    const newIndex = tasks.findIndex((task) => task.$id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    // Update local state immediately for smooth UX
    const newTasks = arrayMove(tasks, oldIndex, newIndex);
    const updatedTasks = newTasks.map((task, index) => ({
      ...task,
      global_order: index
    }));
    setTasks(updatedTasks);

    try {
      // Update all affected tasks in the database
      await Promise.all(
        updatedTasks.map(task => 
          updateTask(task.$id, { global_order: task.global_order })
        )
      );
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
        All done! 🎉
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
