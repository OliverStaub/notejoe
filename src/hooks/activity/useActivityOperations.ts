import { useState, useCallback, useMemo } from 'react';
import { Activity, ActivityPlan } from '@/types/activity';
import { useAuth } from '@/contexts/AuthContext';
import { ActivityService, CreateActivityData } from '@/lib/services/ActivityService';
import { ActivityRepository, ActivityPlanRepository } from '@/lib/repositories';

/**
 * Hook for activity operations
 * Uses ActivityService for business logic (3-layer architecture)
 */
export function useActivityOperations() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Initialize service layer (only once per hook instance)
  const activityService = useMemo(() => {
    const activityRepo = new ActivityRepository();
    const activityPlanRepo = new ActivityPlanRepository();
    return new ActivityService(activityRepo, activityPlanRepo);
  }, []);

  const fetchActivities = useCallback(async (): Promise<Activity[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await activityService.getUserActivities(user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch activities';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user, activityService]);

  const fetchActivitiesForDate = useCallback(async (date: string): Promise<Activity[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await activityService.getActivitiesForDate(user.$id, date);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch activities for date';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user, activityService]);

  const fetchPlannedActivities = useCallback(async (): Promise<{ date: string; activities: Activity[] }[]> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await activityService.getAllPlannedActivities(user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch planned activities';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user, activityService]);

  const createActivity = useCallback(async (activityData: CreateActivityData): Promise<Activity> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await activityService.createActivity(activityData, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create activity';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user, activityService]);

  const updateActivity = useCallback(async (activityId: string, updates: Partial<Activity>): Promise<Activity> => {
    try {
      setLoading(true);
      setError(null);

      return await activityService.updateActivity(activityId, updates);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update activity';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [activityService]);

  const deleteActivity = useCallback(async (activityId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await activityService.deleteActivity(activityId);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete activity';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [activityService]);

  const reorderActivities = useCallback(async (activityIds: string[]): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await activityService.reorderActivities(activityIds);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to reorder activities';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [activityService]);

  const planActivity = useCallback(async (activityId: string, date: string): Promise<ActivityPlan> => {
    try {
      setLoading(true);
      setError(null);

      if (!user) {
        throw new Error('User not authenticated');
      }

      return await activityService.planActivity(activityId, date, user.$id);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to plan activity';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [user, activityService]);

  const unplanActivity = useCallback(async (activityId: string, date: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      await activityService.unplanActivity(activityId, date);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to unplan activity';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [activityService]);

  return {
    loading,
    error,
    fetchActivities,
    fetchActivitiesForDate,
    fetchPlannedActivities,
    createActivity,
    updateActivity,
    deleteActivity,
    reorderActivities,
    planActivity,
    unplanActivity,
  };
}
