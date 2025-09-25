export interface Category {
  $id?: string;
  name: string;
  type: 'recurring' | 'non-recurring' | 'income';
  parentId?: string;
  userId: string;
  color?: string;
  icon?: string;
  $createdAt?: string;
}

export interface Transaction {
  $id?: string;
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
  $createdAt?: string;
}

export interface BankStatement {
  $id?: string;
  fileName: string;
  uploadDate: string;
  startDate?: string;
  endDate?: string;
  userId: string;
  processed: boolean;
  transactionCount?: number;
  $createdAt?: string;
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
