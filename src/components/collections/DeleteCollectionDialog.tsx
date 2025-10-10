'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Collection } from '@/types/collection';
import { AlertTriangle, CheckCircle2, Circle } from 'lucide-react';

interface DeleteCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  collection: Collection | null;
  onConfirmDelete: (moveToBacklog: boolean) => Promise<void>;
}

export function DeleteCollectionDialog({
  open,
  onOpenChange,
  collection,
  onConfirmDelete
}: DeleteCollectionDialogProps) {
  const [confirmName, setConfirmName] = useState('');
  const [deleteOption, setDeleteOption] = useState<'move' | 'delete'>('move');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!collection || confirmName !== collection.name) {
      return;
    }

    try {
      setIsDeleting(true);
      await onConfirmDelete(deleteOption === 'move');
      setConfirmName('');
      setDeleteOption('move');
      onOpenChange(false);
    } catch (error) {
      console.error('Failed to delete collection:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancel = () => {
    setConfirmName('');
    setDeleteOption('move');
    onOpenChange(false);
  };

  if (!collection) return null;

  const isConfirmValid = confirmName === collection.name;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Delete Collection
          </DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete the collection &quot;{collection.name}&quot;.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Option for tasks */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">
              What should happen to tasks that are only in this collection?
            </Label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setDeleteOption('move')}
                className="flex items-start space-x-3 w-full p-3 rounded-md border hover:bg-accent transition-colors text-left"
              >
                {deleteOption === 'move' ? (
                  <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                )}
                <div className="flex flex-col">
                  <span className="font-medium">Move to Backlog</span>
                  <span className="text-xs text-muted-foreground">
                    Tasks only in this collection will be moved to Backlog
                  </span>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setDeleteOption('delete')}
                className="flex items-start space-x-3 w-full p-3 rounded-md border hover:bg-accent transition-colors text-left"
              >
                {deleteOption === 'delete' ? (
                  <CheckCircle2 className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                )}
                <div className="flex flex-col">
                  <span className="font-medium">Delete tasks</span>
                  <span className="text-xs text-muted-foreground">
                    Permanently delete tasks that are only in this collection
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Confirmation input */}
          <div className="space-y-2">
            <Label htmlFor="confirm-name" className="text-sm font-medium">
              Type <span className="font-bold">{collection.name}</span> to confirm
            </Label>
            <Input
              id="confirm-name"
              value={confirmName}
              onChange={(e) => setConfirmName(e.target.value)}
              placeholder={collection.name}
              className="font-mono"
            />
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={!isConfirmValid || isDeleting}
          >
            {isDeleting ? 'Deleting...' : 'Delete Collection'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
