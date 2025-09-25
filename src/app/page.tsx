'use client';

import { useState, useEffect } from 'react';
import { TaskList } from '@/components/TaskList';
import { MobileAddTaskSheet } from '@/components/MobileAddTaskSheet';
import { AddTaskPopup } from '@/components/AddTaskPopup';
import { Sidebar } from '@/components/Sidebar';
import { BottomNav } from '@/components/BottomNav';
import { LoginForm } from '@/components/LoginForm';
import { Button } from '@/components/ui/button';
import { LogOut, Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Task } from '@/types/task';

export default function Home() {
  const { user, loading, logout } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAddTaskPopupOpen, setIsAddTaskPopupOpen] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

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

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    // Check if we're on mobile to open appropriate dialog
    if (window.innerWidth < 768) {
      setIsMobileSheetOpen(true);
    } else {
      setIsAddTaskPopupOpen(true);
    }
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
    <div className="h-screen bg-background flex overflow-hidden">
      {/* Sidebar for desktop */}
      <Sidebar onAddTaskClick={() => setIsAddTaskPopupOpen(true)} />
      
      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Fixed header */}
        <div className="px-3 py-4 border-b">
          <div className="container mx-auto max-w-2xl md:max-w-4xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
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
              </div>
            </div>
          </div>
        </div>
        
        {/* Scrollable task list container - add padding bottom on mobile for bottom nav */}
        <div className="flex-1 overflow-y-auto pb-16 md:pb-0">
          <div className="container mx-auto px-3 py-4 max-w-2xl md:max-w-4xl">
            <TaskList key={refreshKey} onEditTask={handleEditTask} />
          </div>
        </div>
      </div>
      
      {/* Bottom navigation for mobile */}
      <BottomNav />
      
      {/* Floating add button for mobile - positioned above bottom nav */}
      <Button
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg z-10"
        size="icon"
        onClick={() => setIsMobileSheetOpen(true)}
      >
        <Plus className="h-6 w-6" />
      </Button>
      
      {/* Mobile sheet */}
      <MobileAddTaskSheet
        open={isMobileSheetOpen}
        onOpenChange={(open) => {
          setIsMobileSheetOpen(open);
          if (!open) setEditingTask(null);
        }}
        onTaskAdded={handleTaskAdded}
        editingTask={editingTask}
      />
      
      {/* Desktop popup */}
      <AddTaskPopup 
        open={isAddTaskPopupOpen}
        onOpenChange={(open) => {
          setIsAddTaskPopupOpen(open);
          if (!open) setEditingTask(null);
        }}
        onTaskAdded={handleTaskAdded}
        editingTask={editingTask}
      />
    </div>
  );
}
