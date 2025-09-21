'use client';

import { useState, useEffect } from 'react';
import { TaskList } from '@/components/TaskList';
import { AddTaskForm } from '@/components/AddTaskForm';
import { LoginForm } from '@/components/LoginForm';
import { Button } from '@/components/ui/button';
import { Plus, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const { user, loading, logout } = useAuth();
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  // Handle keyboard shortcut - MUST be before any conditional returns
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

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Show login form if not authenticated
  if (!user) {
    return <LoginForm />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-3 py-4 max-w-2xl">
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex flex-col">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">notejoe</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {user.name || user.email}!</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              variant="outline"
              size="sm"
              onClick={logout}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
            <Button 
              className="flex items-center gap-2 h-10 px-4 text-sm"
              onClick={() => setIsAddTaskOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
          </div>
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
