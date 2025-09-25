/**
 * Application-wide constants
 * Centralized location for configuration values and constants
 */

// Task related constants
export const TASK_CONSTANTS = {
  MIN_ESTIMATED_TIME: 5, // minutes
  MAX_ESTIMATED_TIME: 10080, // 1 week in minutes
  DEFAULT_ESTIMATED_TIME: 30, // minutes
  STATUSES: {
    ACTIVE: 'active',
    DONE: 'done',
  },
} as const;

// UI Constants
export const UI_CONSTANTS = {
  MOBILE_BREAKPOINT: 768, // pixels (md breakpoint)
  MAX_CONTENT_WIDTH: {
    SM: 'max-w-2xl',
    LG: 'max-w-4xl',
  },
  ANIMATION_DURATION: 200, // milliseconds
} as const;

// Keyboard shortcuts
export const KEYBOARD_SHORTCUTS = {
  ADD_TASK: 'n',
} as const;

// App metadata
export const APP_METADATA = {
  NAME: 'notejoe',
  DESCRIPTION: 'Personal productivity and task management',
  VERSION: '1.0.0',
} as const;

// Feature flags (for future use)
export const FEATURE_FLAGS = {
  BUDGET_ENABLED: true,
  DARK_MODE: false,
  TASK_SEARCH: false,
} as const;
