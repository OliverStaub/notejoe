'use client';

import { useState } from 'react';
import { Activity } from '@/types/activity';
import { useActivityOperations } from '@/hooks';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { ActivityForm } from './ActivityForm';

interface AddActivityPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onActivityAdded: () => void;
  editingActivity?: Activity | null;
}

/**
 * Desktop dialog for adding/editing activities
 */
export function AddActivityPopup({
  open,
  onOpenChange,
  onActivityAdded,
  editingActivity
}: AddActivityPopupProps) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 bg-card" showCloseButton={false}>
        <DialogTitle className="sr-only">
          {editingActivity ? 'Edit Activity' : 'Add Activity'}
        </DialogTitle>
        <div className="p-4 space-y-2">
          <ActivityForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            editingActivity={editingActivity}
            loading={loading}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
