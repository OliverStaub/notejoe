'use client';

import { useState } from 'react';
import { useTaskOperations, useTaskForm } from '@/hooks';
import { useCollections } from '@/hooks/useCollections';
import { DateTimePicker } from '@/components/DateTimePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';
import { TagDisplay } from '@/components/tags';
import { CollectionSelector } from '@/components/task/CollectionSelector';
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
  backlogCollectionId?: string;
}

export function AddTaskForm({ open, onOpenChange, onTaskAdded, backlogCollectionId }: AddTaskFormProps) {
  const [loading, setLoading] = useState(false);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const { createTask } = useTaskOperations();
  const { addTaskToCollection } = useCollections();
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
      const newTask = await createTask(taskData);

      // Add task to Backlog collection
      if (backlogCollectionId) {
        await addTaskToCollection(newTask.$id, backlogCollectionId);
      }

      // Add task to selected collections
      for (const collectionId of selectedCollections) {
        if (collectionId !== backlogCollectionId) {
          await addTaskToCollection(newTask.$id, collectionId);
        }
      }

      // Reset form and close dialog
      resetForm();
      setSelectedCollections([]);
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
      <DialogContent className="sm:max-w-md max-h-[85vh] overflow-y-auto mx-3">
        <DialogHeader className="space-y-2 pb-1">
          <DialogTitle className="text-xl font-semibold">Add New Task</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="title" className="text-sm font-medium">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => updateFormField('title', e.target.value)}
              placeholder="Enter task title"
              className="text-sm h-10"
              required
            />
          </div>
          
          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-sm font-medium">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => updateFormField('description', e.target.value)}
              placeholder="Enter task description"
              className="text-sm min-h-[80px] resize-none"
            />
          </div>
          
          <div className="space-y-1.5">
            <Label htmlFor="estimatedTime" className="text-sm font-medium">Estimated Time (minutes) *</Label>
            <Input
              id="estimatedTime"
              type="number"
              min="5"
              max="10080"
              value={formData.estimatedTime}
              onChange={(e) => handleEstimatedTimeChange(e.target.value)}
              placeholder="30"
              className={`text-sm h-10 ${estimatedTimeError ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : ''}`}
              required
            />
            {estimatedTimeError ? (
              <p className="text-xs text-red-600 font-medium">{estimatedTimeError}</p>
            ) : (
              <p className="text-xs text-muted-foreground">Minimum: 5 minutes</p>
            )}
          </div>
          
          <div className="space-y-1.5">
            <Label htmlFor="deadline" className="text-sm font-medium">Deadline *</Label>
            <DateTimePicker
              value={formData.deadline}
              onChange={(value) => updateFormField('deadline', value)}
              placeholder="Select deadline date"
              className="text-sm h-10"
            />
          </div>
          
          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Tags</Label>
            <div className="flex gap-2">
              <Input
                value={currentTag}
                onChange={(e) => setCurrentTag(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Enter a tag"
                className="text-sm h-10 flex-1"
              />
              <Button 
                type="button" 
                variant="outline" 
                onClick={addTag}
                disabled={!currentTag.trim()}
                className="h-10 w-10 p-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Display added tags */}
            {tagList.length > 0 && (
              <div className="mt-2">
                <TagDisplay
                  tags={tagList.join(',')}
                  variant="editable"
                  onRemoveTag={removeTag}
                />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm font-medium">Collections</Label>
            <CollectionSelector
              value={selectedCollections}
              onChange={setSelectedCollections}
              placeholder="Select collections"
            />
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
              className="h-10 px-6 text-sm order-2 sm:order-1"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !!estimatedTimeError} 
              className="h-10 px-6 text-sm order-1 sm:order-2"
            >
              {loading ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
