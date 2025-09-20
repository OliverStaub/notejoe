'use client';

import { useState } from 'react';
import { useTaskOperations, useTaskForm } from '@/hooks';
import { DateTimePicker } from '@/components/DateTimePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { TagDisplay } from '@/components/tags';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface AddTaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskAdded: () => void;
}

export function AddTaskForm({ open, onOpenChange, onTaskAdded }: AddTaskFormProps) {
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

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="space-y-3">
          <DialogTitle className="text-xl font-semibold">Add New Task</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="title" className="text-sm font-medium">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => updateFormField('title', e.target.value)}
              placeholder="Enter task title"
              className="text-base"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description" className="text-sm font-medium">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateFormField('description', e.target.value)}
              placeholder="Enter task description"
              className="text-base min-h-[80px]"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="estimatedTime" className="text-sm font-medium">Estimated Time (minutes) *</Label>
            <Input
              id="estimatedTime"
              type="number"
              min="5"
              max="10080"
              value={formData.estimatedTime}
              onChange={(e) => handleEstimatedTimeChange(e.target.value)}
              placeholder="30"
              className={`text-base ${estimatedTimeError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
              required
            />
            {estimatedTimeError ? (
              <p className="text-xs text-red-600">{estimatedTimeError}</p>
            ) : (
              <p className="text-xs text-gray-500">Minimum: 5 minutes</p>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="deadline" className="text-sm font-medium">Deadline *</Label>
            <DateTimePicker
              value={formData.deadline}
              onChange={(value) => updateFormField('deadline', value)}
              placeholder="Select deadline date and time"
              className="text-base"
            />
          </div>
          
          <div className="space-y-2">
            <Label className="text-sm font-medium">Tags</Label>
            <div className="flex gap-2">
              <Input
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Enter a tag"
                className="text-base flex-1"
              />
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={addTag}
                disabled={!currentTag.trim()}
                className="px-3"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Display added tags */}
            {tagList.length > 0 && (
              <TagDisplay 
                tags={tagList.join(',')}
                variant="editable"
                onRemoveTag={removeTag}
              />
            )}
          </div>
          
          <div className="flex justify-end gap-3 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="px-6"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !!estimatedTimeError} className="px-6">
              {loading ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
