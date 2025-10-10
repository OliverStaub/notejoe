/**
 * Application routes configuration
 * Centralized route definitions to ensure consistency across the app
 */

import { PenTool, Trophy, LucideIcon } from 'lucide-react';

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
  SUCCESS: '/success',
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
    id: 'success',
    label: 'Success',
    href: ROUTES.SUCCESS,
    icon: Trophy,
    description: 'Track your achievements',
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
