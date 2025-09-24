'use client';

import { useState, useEffect } from 'react';
import { TaskList } from '@/components/TaskList';
import { InlineAddTaskForm } from '@/components/InlineAddTaskForm';
import { AddTaskPopup } from '@/components/AddTaskPopup';
import { Sidebar } from '@/components/Sidebar';
import { LoginForm } from '@/components/LoginForm';
import { Button } from '@/components/ui/button';
import { LogOut, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function Home() {
  const { user, loading, logout } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAddTaskPopupOpen, setIsAddTaskPopupOpen] = useState(false);

  // Handle keyboard shortcut for desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Only trigger if not focused on an input element and on desktop
        const target = e.target as HTMLElement;
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
          // Check if we're on desktop (md screen size)
          if (window.innerWidth >= 768) {
            e.preventDefault();
            setIsAddTaskPopupOpen(true);
          }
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
    <div className="min-h-screen bg-background flex">
      {/* Sidebar for desktop */}
      <Sidebar onAddTaskClick={() => setIsAddTaskPopupOpen(true)} />
      
      {/* Main content area */}
      <div className="flex-1 container mx-auto px-3 py-4 max-w-2xl md:max-w-4xl">
        <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="flex flex-col">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">notejoe</h1>
            <p className="text-sm text-muted-foreground">Welcome back, {user.name || user.email}!</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            {/* Mobile Add Task button */}
            <Button
              className="md:hidden flex items-center gap-2 h-10 px-4 text-sm"
              onClick={() => setIsAddTaskPopupOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Add Task
            </Button>
            <Button 
              variant="outline"
              size="sm"
              onClick={logout}
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
        
        <TaskList key={refreshKey} />
        
        {/* Inline form for mobile only */}
        <div className="md:hidden">
          <InlineAddTaskForm 
            onTaskAdded={handleTaskAdded}
          />
        </div>
        
        {/* Desktop popup */}
        <AddTaskPopup 
          open={isAddTaskPopupOpen}
          onOpenChange={setIsAddTaskPopupOpen}
          onTaskAdded={handleTaskAdded}
        />
      </div>
    </div>
  );
}
