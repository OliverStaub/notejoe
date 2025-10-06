'use client';

import { useState } from 'react';
import { Success } from '@/types/success';
import { useSuccessOperations } from '@/hooks';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { SuccessForm } from './SuccessForm';

interface MobileAddSuccessSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccessAdded: () => void;
  editingSuccess?: Success | null;
}

/**
 * Mobile sheet for adding/editing successes
 */
export function MobileAddSuccessSheet({
  open,
  onOpenChange,
  onSuccessAdded,
  editingSuccess
}: MobileAddSuccessSheetProps) {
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-auto max-h-[85vh] p-0">
        <SheetTitle className="sr-only">
          {editingSuccess ? 'Edit Success' : 'Add Success'}
        </SheetTitle>
        <div className="p-4">
          <SuccessForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            editingSuccess={editingSuccess}
            loading={loading}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
