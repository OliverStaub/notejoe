'use client';

import { useEffect, useState } from 'react';
import { Task } from '@/types/task';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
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



export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { loading, error, fetchTasks, markTaskAsDone } = useTaskOperations();

  useEffect(() => {
    loadTasks();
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
    return <div className="text-center text-gray-500 text-lg">All done! 🎉</div>;
  }

  return (
    <div className="space-y-4">
      {tasks.map((task) => (
        <Card key={task.$id} className="relative">
          <CardHeader>
            <CardTitle>{task.title}</CardTitle>
          </CardHeader>
          <CardContent className="pb-12">
            {task.description && (
              <p className="text-gray-600 mb-2">{task.description}</p>
            )}
            <div className="text-sm text-gray-500">
              <p>Deadline: {new Date(task.deadline).toLocaleString()}</p>
              <p>Estimated: {formatMinutes(task.estimatedTime)}</p>
            </div>
            {task.tags && <TagDisplay tags={task.tags} />}
            
            {/* Done button */}
            <div className="absolute bottom-3 right-3">
              <Button 
                size="sm" 
                onClick={() => handleMarkAsDone(task.$id)}
                className="flex items-center gap-1"
              >
                <Check className="h-3 w-3" />
                Done
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
