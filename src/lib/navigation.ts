/**
 * Application routes configuration
 * Centralized route definitions to ensure consistency across the app
 */

import { PenTool, DollarSign, LucideIcon } from 'lucide-react';

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  description?: string;
}

// Route paths as constants to avoid typos and make refactoring easier
export const ROUTES = {
  HOME: '/',
  TASKS: '/',  // Tasks is our home page
  BUDGET: '/budget',
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
  },
} as const;

// Navigation items configuration used by both Sidebar and BottomNav
export const NAV_ITEMS: NavItem[] = [
  {
    id: 'tasks',
    label: 'Tasks',
    href: ROUTES.TASKS,
    icon: PenTool,
    description: 'Manage your tasks',
  },
  {
    id: 'budget',
    label: 'Budget',
    href: ROUTES.BUDGET,
    icon: DollarSign,
    description: 'Manage your personal finances',
  },
];

/**
 * Helper function to check if a pathname matches a route
 * Handles trailing slash issues
 */
export function isActiveRoute(pathname: string, route: string): boolean {
  // Normalize paths by removing trailing slashes for comparison
  const normalizedPathname = pathname.replace(/\/$/, '') || '/';
  const normalizedRoute = route.replace(/\/$/, '') || '/';
  return normalizedPathname === normalizedRoute;
}

/**
 * Get the current nav item based on pathname
 */
export function getCurrentNavItem(pathname: string): NavItem | undefined {
  return NAV_ITEMS.find(item => isActiveRoute(pathname, item.href));
}
