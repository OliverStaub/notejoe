'use client';

import { useState } from 'react';
import { Success } from '@/types/success';
import { useSuccessOperations } from '@/hooks';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { SuccessForm } from './SuccessForm';

interface AddSuccessPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccessAdded: () => void;
  editingSuccess?: Success | null;
}

/**
 * Desktop dialog for adding/editing successes
 */
export function AddSuccessPopup({
  open,
  onOpenChange,
  onSuccessAdded,
  editingSuccess
}: AddSuccessPopupProps) {
  const [loading, setLoading] = useState(false);
  const { createSuccess, updateSuccess } = useSuccessOperations();

  const handleSubmit = async (data: { title: string; tags?: string; success_date: string }) => {
    try {
      setLoading(true);

      if (editingSuccess) {
        // Update existing success
        await updateSuccess(editingSuccess.$id, {
          title: data.title,
          tags: data.tags,
          success_date: data.success_date,
        });
      } else {
        // Create new success
        await createSuccess(data);
      }

      onSuccessAdded();
      onOpenChange(false);
    } catch (error) {
      console.error('Error saving success:', error);
      alert(error instanceof Error ? error.message : 'Failed to save success');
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
          {editingSuccess ? 'Edit Success' : 'Add Success'}
        </DialogTitle>
        <div className="p-4 space-y-2">
          <SuccessForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            editingSuccess={editingSuccess}
            loading={loading}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
