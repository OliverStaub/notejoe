'use client';

import { useEffect, useState } from 'react';
import { useTaskFormSubmission } from '@/hooks';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { DateSelector } from '@/components/DateSelector';
import { TimeSelector } from '@/components/TimeSelector';
import { TagSelector } from './TagSelector';
import { CollectionSelector } from './CollectionSelector';
import { Task } from '@/types/task';

interface AddTaskPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskAdded: () => void;
  editingTask?: Task | null;
  backlogCollectionId?: string;
}

export function AddTaskPopup({ open, onOpenChange, onTaskAdded, editingTask, backlogCollectionId }: AddTaskPopupProps) {
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);

  const {
    formData,
    tagList,
    estimatedTimeError,
    updateFormField,
    handleEstimatedTimeChange,
    setTagList,
    loading,
    handleSubmit,
    handleCancel,
    resetForm,
  } = useTaskFormSubmission({
    onTaskAdded,
    onClose: () => onOpenChange(false),
    editingTask,
    backlogCollectionId,
    selectedCollections,
  });

  // Reset form when dialog opens for new task creation
  useEffect(() => {
    if (open && !editingTask) {
      resetForm();
      setSelectedCollections([]);
    }
  }, [open, editingTask, resetForm]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 bg-card">
        <DialogTitle className="sr-only">{editingTask ? 'Edit Task' : 'Add Task'}</DialogTitle>
        <div className="p-6 space-y-4">
          <div>
            <Input
              value={formData.title}
              onChange={(e) => updateFormField('title', e.target.value)}
              placeholder="Task name"
              className="border-none shadow-none text-2xl font-semibold px-0 h-auto py-2 placeholder:text-muted-foreground/60 focus-visible:ring-0"
              autoFocus
            />
          </div>
          
          <div>
            <Input
              value={formData.description}
              onChange={(e) => updateFormField('description', e.target.value)}
              placeholder="Description"
              className="border-none shadow-none text-sm px-0 h-auto py-1 placeholder:text-muted-foreground/60 focus-visible:ring-0"
            />
          </div>

          {/* Quick action buttons */}
          <div className="flex items-center gap-1 pt-2 flex-wrap">
            <DateSelector
              value={formData.deadline}
              onChange={(value) => updateFormField('deadline', value)}
              placeholder="Deadline"
            />
            <TimeSelector
              value={formData.estimatedTime ? parseInt(formData.estimatedTime) : undefined}
              onChange={(value) => handleEstimatedTimeChange(value.toString())}
              placeholder="Time"
            />
            <TagSelector
              value={tagList}
              onChange={setTagList}
              placeholder="Tags"
            />
            <CollectionSelector
              value={selectedCollections}
              onChange={setSelectedCollections}
              placeholder="Collections"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              disabled={loading}
              className="h-8 px-3 text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              size="sm"
              disabled={!formData.title.trim() || !formData.estimatedTime || !formData.deadline || loading || !!estimatedTimeError}
              className="h-8 px-4 text-xs"
            >
              {loading ? (editingTask ? 'Updating...' : 'Creating...') : (editingTask ? 'Update task' : 'Add task')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
