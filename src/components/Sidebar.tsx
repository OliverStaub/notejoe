'use client';

import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { NAV_ITEMS, isActiveRoute, ROUTES } from '@/lib/navigation';

interface SidebarProps {
  onAddTaskClick?: () => void;
}

export function Sidebar({ onAddTaskClick }: SidebarProps) {
  const pathname = usePathname();
  const isTasksPage = isActiveRoute(pathname, ROUTES.TASKS);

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
        {/* Add budget-specific buttons here when needed */}
      </div>

      {/* Navigation */}
      <nav className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = isActiveRoute(pathname, item.href);
          
          return (
            <Link key={item.id} href={item.href}>
              <Button
                variant={isActive ? 'secondary' : 'ghost'}
                className="w-full justify-start gap-2"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
