'use client';

import { Button } from '@/components/ui/button';
import { Plus, PenTool, DollarSign } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

interface SidebarProps {
  onAddTaskClick?: () => void;
}

export function Sidebar({ onAddTaskClick }: SidebarProps) {
  const pathname = usePathname();
  const isTasksPage = pathname === '/';
  const isBudgetPage = pathname === '/budget' || pathname === '/budget/';

  return (
    <aside className="hidden md:flex flex-col w-64 bg-card border-r border-border p-4">
      {/* Page-specific actions */}
      <div className="space-y-2 mb-6">
        {isTasksPage && onAddTaskClick && (
          <Button
            onClick={onAddTaskClick}
            className="w-full justify-start gap-2"
          >
            <Plus className="h-4 w-4" />
            Add task
          </Button>
        )}
      </div>

      {/* Navigation */}
      <nav className="space-y-1">
        <Link href="/">
          <Button
            variant={isTasksPage ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-2"
          >
            <PenTool className="h-4 w-4" />
            Tasks
          </Button>
        </Link>
        <Link href="/budget">
          <Button
            variant={isBudgetPage ? 'secondary' : 'ghost'}
            className="w-full justify-start gap-2"
          >
            <DollarSign className="h-4 w-4" />
            Budget
          </Button>
        </Link>
      </nav>
    </aside>
  );
}
