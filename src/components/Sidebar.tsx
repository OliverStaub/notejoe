'use client';

import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface SidebarProps {
  onAddTaskClick?: () => void;
}

export function Sidebar({ onAddTaskClick }: SidebarProps) {

  return (
    <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border p-4">
      {/* Page-specific actions */}
      <div className="space-y-2 mb-6">
        {onAddTaskClick && (
          <Button
            onClick={onAddTaskClick}
            className="w-full justify-start gap-2"
          >
            <Plus className="h-4 w-4" />
            Add task
          </Button>
        )}
        {/* Add budget-specific buttons here when needed */}
      </div>
    </aside>
  );
}
