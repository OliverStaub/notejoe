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
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-3 py-4 max-w-2xl">
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">notejoe</h1>
          <Button 
            className="flex items-center gap-2 h-10 px-4 text-sm w-full sm:w-auto"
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
    </div>
  );
}
