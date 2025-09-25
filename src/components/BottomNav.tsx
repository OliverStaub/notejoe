'use client';

import { Button } from '@/components/ui/button';
import { PenTool, DollarSign } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export function BottomNav() {
  const pathname = usePathname();
  const isTasksPage = pathname === '/';
  const isBudgetPage = pathname === '/budget' || pathname === '/budget/';

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border">
      <div className="flex justify-around items-center h-16">
        <Link href="/" className="flex-1">
          <Button
            variant={isTasksPage ? 'secondary' : 'ghost'}
            className="w-full h-full rounded-none flex flex-col gap-1 py-2"
          >
            <PenTool className="h-5 w-5" />
            <span className="text-xs">Tasks</span>
          </Button>
        </Link>
        <Link href="/budget" className="flex-1">
          <Button
            variant={isBudgetPage ? 'secondary' : 'ghost'}
            className="w-full h-full rounded-none flex flex-col gap-1 py-2"
          >
            <DollarSign className="h-5 w-5" />
            <span className="text-xs">Budget</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
