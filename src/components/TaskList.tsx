'use client';

import { useEffect, useState } from 'react';
import { databases, DATABASE_ID, COLLECTIONS } from '@/lib/appwrite';
import { Task } from '@/types/task';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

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

// Generate consistent colors for tags
function getTagColor(tag: string): string {
  const colors = [
    'bg-blue-100 text-blue-800',
    'bg-green-100 text-green-800', 
    'bg-yellow-100 text-yellow-800',
    'bg-red-100 text-red-800',
    'bg-purple-100 text-purple-800',
    'bg-pink-100 text-pink-800',
    'bg-indigo-100 text-indigo-800',
    'bg-gray-100 text-gray-800'
  ];
  
  // Simple hash function to get consistent color for same tag
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return colors[Math.abs(hash) % colors.length];
}

function TagList({ tags }: { tags: string }) {
  const tagArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
  
  return (
    <div className="flex flex-wrap gap-1 mt-2">
      {tagArray.map((tag, index) => (
        <span 
          key={index}
          className={`px-2 py-1 rounded-full text-xs font-medium ${getTagColor(tag)}`}
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

export function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.TASKS
      );
      // Filter out completed tasks
      const activeTasks = (response.documents as Task[]).filter(task => task.state !== 'done');
      setTasks(activeTasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const markTaskAsDone = async (taskId: string) => {
    try {
      await databases.updateDocument(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        taskId,
        { state: 'done' }
      );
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
            {task.tags && <TagList tags={task.tags} />}
            
            {/* Done button */}
            <div className="absolute bottom-3 right-3">
              <Button 
                size="sm" 
                onClick={() => markTaskAsDone(task.$id)}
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
