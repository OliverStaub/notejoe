import { useState } from 'react';
import { databases, account, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { ID, Query } from 'appwrite';
import { Transaction, Category, TransactionSummary } from '@/types/budget';

interface TransactionInput {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  subcategory: string;
  isRecurring: boolean;
  merchant: string | null;
}

export function useBudgetOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch transactions for a date range
  const fetchTransactions = async (startDate: string, endDate: string) => {
    try {
      const user = await account.get();
      const response = await databases.listDocuments<Transaction>(
        DATABASE_ID,
        TABLES.TRANSACTION,
        [
          Query.equal('userId', user.$id),
          Query.greaterThanEqual('date', startDate),
          Query.lessThanEqual('date', endDate),
          Query.orderDesc('date'),
          Query.limit(1000)
        ]
      );
      return response.documents;
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  };

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      const user = await account.get();
      const response = await databases.listDocuments<Category>(
        DATABASE_ID,
        TABLES.CATEGORY,
        [
          Query.equal('userId', user.$id),
          Query.limit(100)
        ]
      );
      return response.documents;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  };

  // Create multiple transactions (after AI processing)
  const createTransactions = async (transactions: TransactionInput[]) => {
    try {
      setLoading(true);
      const user = await account.get();
      
      // Create a bank statement record first
      const statementDoc = await databases.createDocument(
        DATABASE_ID,
        TABLES.BANK_STATEMENT,
        ID.unique(),
        {
          fileName: 'Uploaded Statement',
          uploadDate: new Date().toISOString(),
          userId: user.$id,
          processed: true,
          transactionCount: transactions.length,
          startDate: transactions.length > 0 ? 
            transactions.reduce((min, t) => t.date < min ? t.date : min, transactions[0].date) : null,
          endDate: transactions.length > 0 ? 
            transactions.reduce((max, t) => t.date > max ? t.date : max, transactions[0].date) : null
        }
      );
      
      const promises = transactions.map(transaction => 
        databases.createDocument(
          DATABASE_ID,
          TABLES.TRANSACTION,
          ID.unique(),
          {
            description: transaction.description,
            amount: transaction.amount,
            date: transaction.date + 'T00:00:00.000Z', // Convert to full datetime
            type: transaction.type,
            category: transaction.category,
            subcategory: transaction.subcategory,
            isRecurring: transaction.isRecurring || false,
            merchant: transaction.merchant,
            userId: user.$id,
            statementId: statementDoc.$id
          }
        )
      );
      
      await Promise.all(promises);
      return true;
    } catch (error) {
      console.error('Error creating transactions:', error);
      setError('Failed to save transactions');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Process bank statement with AI
  const processBankStatement = async (file: File) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('📄 Processing file:', {
        name: file.name,
        type: file.type,
        size: file.size
      });
      
      // Convert file to base64
      const base64 = await fileToBase64(file);
      console.log('✅ File converted to base64, length:', base64.length);
      
      // Send to API endpoint for AI processing
      console.log('📤 Sending request to /api/process-statement');
      const response = await fetch('/api/process-statement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          file: base64,
          fileName: file.name,
          mimeType: file.type
        }),
      });

      console.log('📥 Response received:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error response:', errorText);
        throw new Error(`Failed to process statement: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('🎆 Success! Transactions received:', data);
      return data.transactions;
      
    } catch (error) {
      console.error('❌ Error processing statement:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to process bank statement';
      setError(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Calculate summary statistics with category grouping
  const calculateSummary = (transactions: Transaction[]): TransactionSummary => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    // Group by category
    const categoryMap = new Map<string, { amount: number; transactions: number }>();
    
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        const category = t.category || 'Other';
        const existing = categoryMap.get(category) || { amount: 0, transactions: 0 };
        categoryMap.set(category, {
          amount: existing.amount + Math.abs(t.amount),
          transactions: existing.transactions + 1
        });
      });

    const categoryBreakdown = Array.from(categoryMap.entries()).map(([category, data]) => ({
      category,
      amount: data.amount,
      percentage: totalExpenses > 0 ? (data.amount / totalExpenses) * 100 : 0,
      transactions: data.transactions
    }))
    .sort((a, b) => b.amount - a.amount);

    // Calculate monthly trend
    const monthlyMap = new Map<string, { income: number; expenses: number }>();
    
    transactions.forEach(t => {
      const monthKey = t.date.substring(0, 7); // YYYY-MM
      const existing = monthlyMap.get(monthKey) || { income: 0, expenses: 0 };
      
      if (t.type === 'income') {
        existing.income += Math.abs(t.amount);
      } else {
        existing.expenses += Math.abs(t.amount);
      }
      
      monthlyMap.set(monthKey, existing);
    });

    const monthlyTrend = Array.from(monthlyMap.entries())
      .map(([month, data]) => ({
        month,
        income: data.income,
        expenses: data.expenses,
        net: data.income - data.expenses
      }))
      .sort((a, b) => a.month.localeCompare(b.month));

    return {
      totalIncome,
      totalExpenses,
      netAmount: totalIncome - totalExpenses,
      categoryBreakdown,
      monthlyTrend
    };
  };

  return {
    loading,
    error,
    fetchTransactions,
    fetchCategories,
    createTransactions,
    processBankStatement,
    calculateSummary,
  };
}

// Helper function to convert file to base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}
