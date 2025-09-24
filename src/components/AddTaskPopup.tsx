'use client';

import { useState } from 'react';
import { useTaskOperations, useTaskForm } from '@/hooks';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DateSelector } from '@/components/DateSelector';
import { TimeSelector } from '@/components/TimeSelector';
import { TagDisplay } from '@/components/tags';
import { Tag, Plus } from 'lucide-react';

interface AddTaskPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskAdded: () => void;
}

export function AddTaskPopup({ open, onOpenChange, onTaskAdded }: AddTaskPopupProps) {
  const [loading, setLoading] = useState(false);
  const { createTask } = useTaskOperations();
  const {
    formData,
    currentTag,
    tagList,
    estimatedTimeError,
    updateFormField,
    handleEstimatedTimeChange,
    setCurrentTag,
    addTag,
    removeTag,
    resetForm,
    validateForm,
    getFormDataForSubmit
  } = useTaskForm();

  const handleCancel = () => {
    resetForm();
    onOpenChange(false);
  };

  const handleSubmit = async () => {
    const validation = validateForm();
    if (!validation.isValid) {
      alert(validation.error);
      return;
    }

    try {
      setLoading(true);
      const taskData = getFormDataForSubmit();
      await createTask(taskData);

      // Reset form and close dialog
      resetForm();
      onOpenChange(false);
      onTaskAdded();
      
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Failed to create task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 bg-card">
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

          {/* Tag input */}
          <div className="space-y-2">
            <div className="flex gap-2">
              <Input
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                placeholder="Add a tag"
                className="border-none shadow-none text-sm px-0 h-auto py-1 placeholder:text-muted-foreground/60 focus-visible:ring-0 flex-1"
              />
              <Button 
                type="button" 
                variant="ghost" 
                onClick={addTag}
                disabled={!currentTag.trim()}
                className="h-auto w-auto p-1"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            
            {/* Display added tags */}
            {tagList.length > 0 && (
              <div className="-mt-1">
                <TagDisplay 
                  tags={tagList.join(',')}
                  variant="editable"
                  onRemoveTag={removeTag}
                />
              </div>
            )}
          </div>

          {/* Quick action buttons */}
          <div className="flex items-center gap-1 pt-2">
            <DateSelector
              value={formData.deadline}
              onChange={(value) => updateFormField('deadline', value)}
              placeholder="Deadline"
            />
            <TimeSelector
              value={parseInt(formData.estimatedTime) || undefined}
              onChange={(value) => handleEstimatedTimeChange(value.toString())}
              placeholder="Time"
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
              disabled={!formData.title.trim() || loading || !!estimatedTimeError}
              className="h-8 px-4 text-xs"
            >
              {loading ? 'Creating...' : 'Add task'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
