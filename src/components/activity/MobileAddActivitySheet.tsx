'use client';

import { useState } from 'react';
import { Activity } from '@/types/activity';
import { useActivityOperations } from '@/hooks';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { ActivityForm } from './ActivityForm';

interface MobileAddActivitySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onActivityAdded: () => void;
  editingActivity?: Activity | null;
}

/**
 * Mobile sheet for adding/editing activities
 */
export function MobileAddActivitySheet({
  open,
  onOpenChange,
  onActivityAdded,
  editingActivity
}: MobileAddActivitySheetProps) {
  const [loading, setLoading] = useState(false);
  const { createActivity, updateActivity } = useActivityOperations();

  const handleSubmit = async (data: {
    title: string;
    description?: string;
    location?: string;
    persons?: string;
    tags?: string;
  }) => {
    try {
      setLoading(true);

      if (editingActivity) {
        // Update existing activity
        await updateActivity(editingActivity.$id, data);
      } else {
        // Create new activity
        await createActivity(data);
      }

      onActivityAdded();
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving activity:', error);
      alert(error instanceof Error ? error.message : 'Failed to save activity');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-auto max-h-[85vh] p-0">
        <SheetTitle className="sr-only">
          {editingActivity ? 'Edit Activity' : 'Add Activity'}
        </SheetTitle>
        <div className="p-4">
          <ActivityForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            editingActivity={editingActivity}
            loading={loading}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
