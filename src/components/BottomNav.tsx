'use client';

import { Button } from '@/components/ui/button';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { NAV_ITEMS, isActiveRoute } from '@/lib/navigation';

export function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border">
      <div className="flex justify-around items-center h-16">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = isActiveRoute(pathname, item.href);
          
          return (
            <Link key={item.id} href={item.href} className="flex-1">
              <Button
                variant={isActive ? 'secondary' : 'ghost'}
                className="w-full h-full rounded-none flex flex-col gap-1 py-2"
              >
                <Icon className="h-5 w-5" />
                <span className="text-xs">{item.label}</span>
              </Button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
