/**
 * Transaction category definitions for budget management
 */

export interface Category {
  name: string;
  type: 'recurring' | 'non-recurring' | 'income';
  subcategories: string[];
}

export const TRANSACTION_CATEGORIES: Record<string, Category> = {
  // Recurring expenses
  HOUSING: {
    name: 'Housing',
    type: 'recurring',
    subcategories: ['Rent', 'Mortgage', 'Utilities', 'Property Insurance']
  },
  SUBSCRIPTIONS: {
    name: 'Subscriptions',
    type: 'recurring',
    subcategories: ['Streaming', 'Software', 'Memberships', 'Phone', 'Internet']
  },
  INSURANCE: {
    name: 'Insurance',
    type: 'recurring',
    subcategories: ['Health', 'Life', 'Property', 'Car']
  },
  
  // Non-recurring expenses
  FOOD: {
    name: 'Food & Dining',
    type: 'non-recurring',
    subcategories: ['Groceries', 'Restaurants', 'Delivery', 'Cafes']
  },
  SHOPPING: {
    name: 'Shopping',
    type: 'non-recurring',
    subcategories: ['Clothing', 'Electronics', 'Home', 'Online Shopping']
  },
  TRANSPORT: {
    name: 'Transportation',
    type: 'non-recurring',
    subcategories: ['Public Transport', 'Fuel', 'Uber/Taxi', 'Parking']
  },
  ENTERTAINMENT: {
    name: 'Entertainment',
    type: 'non-recurring',
    subcategories: ['Events', 'Movies', 'Activities', 'Games']
  },
  HEALTH: {
    name: 'Health',
    type: 'non-recurring',
    subcategories: ['Medical', 'Pharmacy', 'Wellness', 'Fitness']
  },
  TRAVEL: {
    name: 'Travel',
    type: 'non-recurring',
    subcategories: ['Flights', 'Hotels', 'Vacation', 'Accommodation']
  },
  SERVICES: {
    name: 'Services',
    type: 'non-recurring',
    subcategories: ['Banking Fees', 'Professional Services', 'Repairs']
  },
  OTHER: {
    name: 'Other',
    type: 'non-recurring',
    subcategories: ['Miscellaneous', 'Cash Withdrawal', 'Transfers']
  },
  
  // Income
  INCOME: {
    name: 'Income',
    type: 'income',
    subcategories: ['Salary', 'Transfer', 'Refund', 'Investment', 'Other']
  },
};

/**
 * Get category by name (case-insensitive)
 */
export function getCategoryByName(name: string): Category | undefined {
  return Object.values(TRANSACTION_CATEGORIES).find(
    cat => cat.name.toLowerCase() === name.toLowerCase()
  );
}

/**
 * Get all expense categories (excluding income)
 */
export function getExpenseCategories(): Category[] {
  return Object.values(TRANSACTION_CATEGORIES).filter(
    cat => cat.type !== 'income'
  );
}

/**
 * Get all recurring expense categories
 */
export function getRecurringCategories(): Category[] {
  return Object.values(TRANSACTION_CATEGORIES).filter(
    cat => cat.type === 'recurring'
  );
}
