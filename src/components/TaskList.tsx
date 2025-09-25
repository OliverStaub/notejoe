'use client';

import { useEffect, useState } from 'react';
import { Task } from '@/types/task';
import { TaskItem } from '@/components/TaskItem';
import { useTaskOperations } from '@/hooks';

interface TaskListProps {
  onEditTask?: (task: Task) => void;
}

/**
 * Main task list component
 * Displays all active tasks in a clean list format with drag and drop reordering
 */
export function TaskList({ onEditTask }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [touchStart, setTouchStart] = useState<{ y: number; task: Task } | null>(null);
  const [touchDragTarget, setTouchDragTarget] = useState<Task | null>(null);
  const { loading, error, fetchTasks, markTaskAsDone, updateTask } = useTaskOperations();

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
   * Handle drag start
   */
  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  /**
   * Handle drag over
   */
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  /**
   * Handle drop - reorder tasks
   */
  const handleDrop = async (targetTask: Task) => {
    if (!draggedTask || draggedTask.$id === targetTask.$id) {
      setDraggedTask(null);
      return;
    }

    try {
      // Create new task order
      const newTasks = [...tasks];
      const draggedIndex = newTasks.findIndex(task => task.$id === draggedTask.$id);
      const targetIndex = newTasks.findIndex(task => task.$id === targetTask.$id);
      
      // Remove dragged task and insert at new position
      newTasks.splice(draggedIndex, 1);
      newTasks.splice(targetIndex, 0, draggedTask);
      
      // Update order values
      const updatedTasks = newTasks.map((task, index) => ({
        ...task,
        order: index
      }));
      
      // Update local state immediately for smooth UX
      setTasks(updatedTasks);
      
      // Update all affected tasks in the database
      await Promise.all(
        updatedTasks.map(task => 
          updateTask(task.$id, { order: task.order })
        )
      );
      
    } catch (error) {
      console.error('Error reordering tasks:', error);
      // Reload tasks to sync with server state
      loadTasks();
      alert('Failed to reorder tasks. Please try again.');
    } finally {
      setDraggedTask(null);
    }
  };

  /**
   * Handle touch start for mobile drag
   */
  const handleTouchStart = (task: Task, e: React.TouchEvent) => {
    e.preventDefault();
    setTouchStart({
      y: e.touches[0].clientY,
      task
    });
    setDraggedTask(task);
  };

  /**
   * Handle touch move for mobile drag
   */
  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    
    e.preventDefault();
    const currentY = e.touches[0].clientY;
    
    // Find which task we're hovering over
    const elements = document.elementsFromPoint(e.touches[0].clientX, currentY);
    const taskElement = elements.find(el => el.closest('[data-task-id]'));
    
    if (taskElement) {
      const taskId = taskElement.closest('[data-task-id]')?.getAttribute('data-task-id');
      const targetTask = tasks.find(task => task.$id === taskId);
      if (targetTask) {
        setTouchDragTarget(targetTask);
      }
    }
  };

  /**
   * Handle touch end for mobile drag
   */
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart || !touchDragTarget) {
      setTouchStart(null);
      setTouchDragTarget(null);
      setDraggedTask(null);
      return;
    }
    
    e.preventDefault();
    
    // Perform the drop operation
    handleDrop(touchDragTarget);
    
    // Clean up
    setTouchStart(null);
    setTouchDragTarget(null);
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
    <div className="divide-y divide-border" role="list">
      {tasks.map((task) => (
        <div key={task.$id} data-task-id={task.$id}>
          <TaskItem
            task={task}
            onMarkComplete={handleMarkComplete}
            onEdit={handleEditTask}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            isDragging={draggedTask?.$id === task.$id}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          />
        </div>
      ))}
    </div>
  );
}
