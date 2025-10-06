'use client';

import { useEffect, useState } from 'react';
import { Success } from '@/types/success';
import { SuccessItem } from './SuccessItem';
import { useSuccessOperations } from '@/hooks';
import { Calendar } from '@/components/ui/calendar';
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

interface SuccessListProps {
  onEditSuccess?: (success: Success) => void;
  refreshKey?: number;
}

/**
 * Success list component with calendar
 * Displays a calendar to select a date and shows successes for that date
 */
export function SuccessList({ onEditSuccess, refreshKey }: SuccessListProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [successes, setSuccesses] = useState<Success[]>([]);
  const { loading, error, fetchSuccessesForDate, deleteSuccess, reorderSuccesses } = useSuccessOperations();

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
    loadSuccesses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate, refreshKey]);

  /**
   * Load successes for the selected date
   */
  const loadSuccesses = async () => {
    try {
      const dateStr = selectedDate.toISOString();
      const successList = await fetchSuccessesForDate(dateStr);
      setSuccesses(successList);
    } catch (err) {
      console.error('Failed to load successes:', err);
    }
  };

  /**
   * Handle deleting a success
   */
  const handleDelete = async (successId: string) => {
    try {
      await deleteSuccess(successId);
      // Remove from local state immediately for better UX
      setSuccesses(prevSuccesses => prevSuccesses.filter(s => s.$id !== successId));
    } catch (err) {
      console.error('Error deleting success:', err);
      alert('Failed to delete success. Please try again.');
    }
  };

  /**
   * Handle editing a success
   */
  const handleEdit = (success: Success) => {
    onEditSuccess?.(success);
  };

  /**
   * Handle drag end - reorder successes for the selected date
   */
  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = successes.findIndex((s) => s.$id === active.id);
    const newIndex = successes.findIndex((s) => s.$id === over.id);

    if (oldIndex === -1 || newIndex === -1) {
      return;
    }

    // Update local state immediately for smooth UX
    const newSuccesses = arrayMove(successes, oldIndex, newIndex);
    setSuccesses(newSuccesses);

    try {
      // Reorder successes for this date
      const successIds = newSuccesses.map(s => s.$id);
      await reorderSuccesses(selectedDate.toISOString(), successIds);
    } catch (error) {
      console.error('Error reordering successes:', error);
      // Reload successes to sync with server state
      loadSuccesses();
      alert('Failed to reorder successes. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Calendar */}
      <div className="flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => date && setSelectedDate(date)}
          className="rounded-md border"
        />
      </div>

      {/* Successes List */}
      <div>
        <h2 className="text-lg font-semibold mb-4">
          Successes for {selectedDate.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          })}
        </h2>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-8">
            <div className="text-muted-foreground">Loading successes...</div>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="text-center py-8">
            <div className="text-red-500">Error: {error}</div>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && successes.length === 0 && (
          <div className="text-center text-muted-foreground py-8">
            No successes for this day. Add one to get started!
          </div>
        )}

        {/* Successes list with drag and drop */}
        {!loading && !error && successes.length > 0 && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={successes.map(s => s.$id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="divide-y divide-border" role="list">
                {successes.map((success) => (
                  <SuccessItem
                    key={success.$id}
                    success={success}
                    onDelete={handleDelete}
                    onEdit={handleEdit}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}
