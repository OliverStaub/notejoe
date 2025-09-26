import { Models } from 'appwrite';

export interface Category extends Models.Document {
  name: string;
  type: 'recurring' | 'non-recurring' | 'income';
  parentId?: string;
  userId: string;
  color?: string;
  icon?: string;
  subcategories?: string[];
}

export interface Transaction extends Models.Document {
  description: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
  category?: string;
  subcategory?: string;
  isRecurring?: boolean;
  merchant?: string;
  userId: string;
  statementId?: string;
  excluded?: boolean;
}

export interface ProcessedTransaction {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  subcategory: string;
  isRecurring: boolean;
  merchant: string | null;
}

export interface BankStatement extends Models.Document {
  fileName: string;
  uploadDate: string;
  startDate?: string;
  endDate?: string;
  userId: string;
  processed?: boolean;
  transactionCount?: number;
}

export interface TransactionSummary {
  totalIncome: number;
  totalExpenses: number;
  netAmount: number;
  categoryBreakdown: {
    category: string;
    amount: number;
    percentage: number;
    transactions: number;
  }[];
  monthlyTrend?: {
    month: string;
    income: number;
    expenses: number;
    net: number;
  }[];
}
