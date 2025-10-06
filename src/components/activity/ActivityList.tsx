'use client';

import { useEffect, useState } from 'react';
import { Activity } from '@/types/activity';
import { ActivityItem } from './ActivityItem';
import { useActivityOperations } from '@/hooks';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';

interface ActivityListProps {
  onEditActivity?: (activity: Activity) => void;
  refreshKey?: number;
}

/**
 * Activity list component
 * Displays all activities with drag-and-drop reordering
 */
export function ActivityList({ onEditActivity, refreshKey }: ActivityListProps) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const { loading, error, fetchActivities, deleteActivity, reorderActivities } = useActivityOperations();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    loadActivities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  /**
   * Load all activities
   */
  const loadActivities = async () => {
    try {
      const activityList = await fetchActivities();
      setActivities(activityList);
    } catch (err) {
      console.error('Failed to load activities:', err);
    }
  };

  /**
   * Handle deleting an activity
   */
  const handleDelete = async (activityId: string) => {
    try {
      await deleteActivity(activityId);
      // Remove from local state immediately for better UX
      setActivities(prevActivities => prevActivities.filter(a => a.$id !== activityId));
    } catch (err) {
      console.error('Error deleting activity:', err);
      alert('Failed to delete activity. Please try again.');
    }
  };

  /**
   * Handle editing an activity
   */
  const handleEdit = (activity: Activity) => {
    onEditActivity?.(activity);
  };

  /**
   * Handle drag end - reorder activities
   */
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = activities.findIndex((a) => a.$id === active.id);
    const newIndex = activities.findIndex((a) => a.$id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    // Update local state immediately for smooth UX
    const newActivities = arrayMove(activities, oldIndex, newIndex);
    setActivities(newActivities);

    try {
      // Reorder activities
      const activityIds = newActivities.map(a => a.$id);
      await reorderActivities(activityIds);
    } catch (error) {
      console.error('Error reordering activities:', error);
      // Reload activities to sync with server state
      loadActivities();
      alert('Failed to reorder activities. Please try again.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Loading state */}
      {loading && (
        <div className="text-center py-8">
          <div className="text-muted-foreground">Loading activities...</div>
        </div>
      )}

      {/* Error state */}
      {error && (
        <div className="text-center py-8">
          <div className="text-red-500">Error: {error}</div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && activities.length === 0 && (
        <div className="text-center text-muted-foreground py-8">
          No activities yet. Add one to get started!
        </div>
      )}

      {/* Activities list with drag and drop */}
      {!loading && !error && activities.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={activities.map(a => a.$id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="divide-y divide-border" role="list">
              {activities.map((activity) => (
                <ActivityItem
                  key={activity.$id}
                  activity={activity}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}
