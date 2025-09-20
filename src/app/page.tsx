'use client';

import { useState, useEffect } from 'react';
import { TaskList } from '@/components/TaskList';
import { AddTaskForm } from '@/components/AddTaskForm';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default function Home() {
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Handle keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Only trigger if not focused on an input element
        const target = e.target as HTMLElement;
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
          e.preventDefault();
          setIsAddTaskOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleTaskAdded = () => {
    // Trigger refresh of task list
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <div className="mb-8 flex justify-between items-center">
        <h1 className="text-3xl font-bold">notejoe</h1>
        <Button 
          className="flex items-center gap-2"
          onClick={() => setIsAddTaskOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </div>
      
      <TaskList key={refreshKey} />
      
      <AddTaskForm 
        open={isAddTaskOpen}
        onOpenChange={setIsAddTaskOpen}
        onTaskAdded={handleTaskAdded}
      />
    </div>
  );
}
