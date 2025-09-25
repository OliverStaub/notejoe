'use client';

import { useEffect, useState } from 'react';
import { Task } from '@/types/task';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, Clock, Calendar } from 'lucide-react';
import { TagDisplay } from '@/components/tags';
import { useTaskOperations } from '@/hooks';

function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours} ${hours === 1 ? 'hour' : 'hours'}`;
  }
  
  return `${hours}h ${remainingMinutes}m`;
}



interface TaskListProps {
  onEditTask?: (task: Task) => void;
}

export function TaskList({ onEditTask }: TaskListProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { loading, error, fetchTasks, markTaskAsDone } = useTaskOperations();

  useEffect(() => {
    loadTasks();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadTasks = async () => {
    try {
      const activeTasks = await fetchTasks();
      setTasks(activeTasks);
    } catch (err) {
      // Error is already handled in the hook
      console.error('Failed to load tasks:', err);
    }
  };

  const handleMarkAsDone = async (taskId: string) => {
    try {
      await markTaskAsDone(taskId);
      // Remove the task from the local state immediately
      setTasks(prevTasks => prevTasks.filter(task => task.$id !== taskId));
    } catch (err) {
      console.error('Error marking task as done:', err);
      alert('Failed to mark task as done. Please try again.');
    }
  };

  if (loading) {
    return <div className="text-center">Loading tasks...</div>;
  }

  if (error) {
    return <div className="text-center text-red-500">Error: {error}</div>;
  }

  if (tasks.length === 0) {
    return <div className="text-center text-muted-foreground py-8">All done! 🎉</div>;
  }

  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <Card key={task.$id} className="border-0 shadow-sm bg-card p-4">
          <div className="flex items-start gap-3">
            {/* Completion Circle */}
            <button
              onClick={() => handleMarkAsDone(task.$id)}
              className="mt-1 w-6 h-6 rounded-full border-2 border-muted-foreground hover:border-primary hover:bg-primary/10 transition-colors flex items-center justify-center flex-shrink-0 group"
            >
              <Check className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            
            {/* Task Content - Clickable */}
            <div 
              className="flex-1 cursor-pointer hover:opacity-75 transition-opacity"
              onClick={() => onEditTask?.(task)}
            >
              <div className="space-y-2">
                {/* Title and Description */}
                <div>
                  <h3 className="text-lg font-semibold leading-snug">
                    {task.title}
                  </h3>
                  {/* Description immediately after title */}
                  {task.description && (
                    <p className="text-sm text-muted-foreground leading-relaxed mt-1">
                      {task.description}
                    </p>
                  )}
                </div>
            
                {/* Deadline, Time, and Tags Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span className="font-medium">
                        {new Date(task.deadline).toLocaleDateString('en-US', {
                          month: 'short', 
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span className="font-medium">
                        {formatMinutes(task.estimatedTime)}
                      </span>
                    </div>
                  </div>
                  
                  {/* Tags on the right */}
                  {task.tags && (
                    <div className="flex-shrink-0">
                      <TagDisplay tags={task.tags} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
