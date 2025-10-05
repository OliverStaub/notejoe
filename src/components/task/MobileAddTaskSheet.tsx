'use client';

import { useEffect, useState } from 'react';
import { useTaskFormSubmission } from '@/hooks';
import { useCollections } from '@/hooks/useCollections';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DateSelector } from '@/components/DateSelector';
import { TimeSelector } from '@/components/TimeSelector';
import { TagSelector } from './TagSelector';
import { CollectionSelector } from './CollectionSelector';
import { Task } from '@/types/task';
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet';

interface MobileAddTaskSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskAdded: () => void;
  editingTask?: Task | null;
  currentCollectionId?: string;
}

export function MobileAddTaskSheet({ open, onOpenChange, onTaskAdded, editingTask, currentCollectionId }: MobileAddTaskSheetProps) {
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const { getTaskCollections } = useCollections();

  const {
    formData,
    tagList,
    estimatedTimeError,
    updateFormField,
    handleEstimatedTimeChange,
    setTagList,
    loading,
    handleSubmit: baseHandleSubmit,
    handleCancel: baseHandleCancel,
    resetForm,
  } = useTaskFormSubmission({
    onTaskAdded,
    onClose: () => onOpenChange(false),
    editingTask,
    selectedCollections,
  });

  // Load collections when editing a task
  useEffect(() => {
    const loadTaskCollections = async () => {
      if (open && editingTask) {
        try {
          const collections = await getTaskCollections(editingTask.$id);
          setSelectedCollections(collections);
        } catch (error) {
          console.error('Failed to load task collections:', error);
        }
      }
    };
    loadTaskCollections();
  }, [open, editingTask, getTaskCollections]);

  // Reset form and preselect current collection for new tasks
  useEffect(() => {
    if (open && !editingTask) {
      resetForm();
      // Preselect the current collection
      if (currentCollectionId) {
        setSelectedCollections([currentCollectionId]);
      } else {
        setSelectedCollections([]);
      }
    }
  }, [open, editingTask, resetForm, currentCollectionId]);

  const handleSubmit = async (e: React.FormEvent) => {
    await baseHandleSubmit(e);
  };

  const handleCancel = () => {
    baseHandleCancel();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="h-auto max-h-[90vh] overflow-y-auto rounded-t-xl border-0 p-4 [&>button]:hidden"
      >
        <SheetTitle className="sr-only">{editingTask ? 'Edit Task' : 'Add Task'}</SheetTitle>
        <form onSubmit={handleSubmit} className="space-y-2">
          {/* Task name */}
          <Input
            value={formData.title}
            onChange={(e) => updateFormField('title', e.target.value)}
            placeholder="Task name"
            className="border-none shadow-none text-2xl font-medium px-0 h-auto py-0 leading-tight placeholder:text-muted-foreground/60 focus-visible:ring-0"
            autoFocus
          />

          {/* Description */}
          <Input
            value={formData.description}
            onChange={(e) => updateFormField('description', e.target.value)}
            placeholder="Description"
            className="border-none shadow-none text-sm px-0 h-auto py-0 placeholder:text-muted-foreground/60 focus-visible:ring-0"
          />
          
          {/* Date and time selectors */}
          <div className="flex items-start gap-2 flex-wrap">
            <DateSelector
              value={formData.deadline}
              onChange={(value) => updateFormField('deadline', value)}
              placeholder="Today"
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
          <div className="flex gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={loading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!formData.title.trim() || !formData.estimatedTime || !formData.deadline || loading || !!estimatedTimeError}
              className="flex-1"
            >
              {loading ? (editingTask ? 'Updating...' : 'Creating...') : (editingTask ? 'Update task' : 'Add task')}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
