import { useState, useCallback, useMemo } from 'react';
import { Success } from '@/types/success';
import { useAuth } from '@/contexts/AuthContext';
import { SuccessService, CreateSuccessData } from '@/lib/services';
import { SuccessRepository } from '@/lib/repositories';

/**
 * Hook for success operations
 * Uses SuccessService for business logic (3-layer architecture)
 */
export function useSuccessOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Initialize service layer (only once per hook instance)
  const successService = useMemo(() => {
    const successRepo = new SuccessRepository();
    return new SuccessService(successRepo);
  }, []);

  const fetchSuccessesForDate = useCallback(async (date: string): Promise<Success[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await successService.getSuccessesForDate(user.$id, date);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch successes';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user, successService]);

  const createSuccess = useCallback(async (successData: CreateSuccessData): Promise<Success> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await successService.createSuccess(successData, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create success';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user, successService]);

  const updateSuccess = useCallback(async (successId: string, updates: Partial<Success>): Promise<Success> => {
    try {
      setLoading(true);
      setError(null);

      return await successService.updateSuccess(successId, updates);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update success';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [successService]);

  const deleteSuccess = useCallback(async (successId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await successService.deleteSuccess(successId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete success';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [successService]);

  const reorderSuccesses = useCallback(async (date: string, successIds: string[]): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      await successService.reorderSuccesses(user.$id, date, successIds);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reorder successes';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user, successService]);

  return {
    loading,
    error,
    fetchSuccessesForDate,
    createSuccess,
    updateSuccess,
    deleteSuccess,
    reorderSuccesses,
  };
}
