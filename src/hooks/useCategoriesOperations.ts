'use client';

import { useState, useCallback } from 'react';
import { databases, DATABASE_ID, TABLES } from '@/lib/appwrite';
import { Category } from '@/types/budget';
import { Query, ID } from 'appwrite';
import { useAuth } from '@/contexts/AuthContext';

export function useCategoriesOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  
  // Fetch all categories for the current user
  const fetchCategories = useCallback(async (): Promise<Category[]> => {
    if (!user) {
      setError('User not authenticated');
      return [];
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await databases.listDocuments<Category>(
        DATABASE_ID,
        TABLES.CATEGORY,
        [
          Query.equal('userId', user.$id),
          Query.orderDesc('$createdAt')
        ]
      );
      
      return response.documents;
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      setError('Failed to fetch categories');
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  // Create a new category
  const createCategory = useCallback(async (
    name: string,
    type: 'recurring' | 'non-recurring' | 'income',
    subcategories?: string[],
    color?: string,
    icon?: string
  ): Promise<Category | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const document = await databases.createDocument<Category>(
        DATABASE_ID,
        TABLES.CATEGORY,
        ID.unique(),
        {
          name,
          type,
          subcategories: subcategories || [],
          userId: user.$id,
          color,
          icon
        }
      );
      
      return document;
    } catch (error) {
      console.error('Failed to create category:', error);
      setError('Failed to create category');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  // Update an existing category
  const updateCategory = useCallback(async (
    categoryId: string,
    updates: {
      name?: string;
      type?: 'recurring' | 'non-recurring' | 'income';
      subcategories?: string[];
      color?: string;
      icon?: string;
    }
  ): Promise<Category | null> => {
    if (!user) {
      setError('User not authenticated');
      return null;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const document = await databases.updateDocument<Category>(
        DATABASE_ID,
        TABLES.CATEGORY,
        categoryId,
        updates
      );
      
      return document;
    } catch (error) {
      console.error('Failed to update category:', error);
      setError('Failed to update category');
      return null;
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  // Delete a category
  const deleteCategory = useCallback(async (categoryId: string): Promise<boolean> => {
    if (!user) {
      setError('User not authenticated');
      return false;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      await databases.deleteDocument(
        DATABASE_ID,
        TABLES.CATEGORY,
        categoryId
      );
      
      return true;
    } catch (error) {
      console.error('Failed to delete category:', error);
      setError('Failed to delete category');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user]);
  
  // Initialize default categories for a new user
  const initializeDefaultCategories = useCallback(async (): Promise<boolean> => {
    if (!user) {
      setError('User not authenticated');
      return false;
    }
    
    const defaultCategories = [
      // Recurring expenses
      { name: 'Housing', type: 'recurring' as const, subcategories: ['Rent', 'Mortgage', 'Utilities', 'Property Insurance'] },
      { name: 'Subscriptions', type: 'recurring' as const, subcategories: ['Streaming', 'Software', 'Memberships', 'Phone', 'Internet'] },
      { name: 'Insurance', type: 'recurring' as const, subcategories: ['Health', 'Life', 'Property', 'Car'] },
      
      // Non-recurring expenses
      { name: 'Food & Dining', type: 'non-recurring' as const, subcategories: ['Groceries', 'Restaurants', 'Delivery', 'Cafes'] },
      { name: 'Shopping', type: 'non-recurring' as const, subcategories: ['Clothing', 'Electronics', 'Home', 'Online Shopping'] },
      { name: 'Transportation', type: 'non-recurring' as const, subcategories: ['Public Transport', 'Fuel', 'Uber/Taxi', 'Parking'] },
      { name: 'Entertainment', type: 'non-recurring' as const, subcategories: ['Events', 'Movies', 'Activities', 'Games'] },
      { name: 'Health', type: 'non-recurring' as const, subcategories: ['Medical', 'Pharmacy', 'Wellness', 'Fitness'] },
      { name: 'Travel', type: 'non-recurring' as const, subcategories: ['Flights', 'Hotels', 'Vacation', 'Accommodation'] },
      { name: 'Services', type: 'non-recurring' as const, subcategories: ['Banking Fees', 'Professional Services', 'Repairs'] },
      { name: 'Other', type: 'non-recurring' as const, subcategories: ['Miscellaneous', 'Cash Withdrawal', 'Transfers'] },
      
      // Income
      { name: 'Income', type: 'income' as const, subcategories: ['Salary', 'Transfer', 'Refund', 'Investment', 'Other'] },
    ];
    
    setLoading(true);
    setError(null);
    
    try {
      for (const category of defaultCategories) {
        await createCategory(
          category.name,
          category.type,
          category.subcategories
        );
      }
      
      return true;
    } catch (error) {
      console.error('Failed to initialize default categories:', error);
      setError('Failed to initialize default categories');
      return false;
    } finally {
      setLoading(false);
    }
  }, [user, createCategory]);
  
  return {
    loading,
    error,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    initializeDefaultCategories
  };
}
