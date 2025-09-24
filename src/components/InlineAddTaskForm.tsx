'use client';

import { useState } from 'react';
import { useTaskOperations, useTaskForm } from '@/hooks';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DateSelector } from '@/components/DateSelector';
import { TimeSelector } from '@/components/TimeSelector';
import { TagDisplay } from '@/components/tags';
import { Plus } from 'lucide-react';

interface InlineAddTaskFormProps {
  onTaskAdded: () => void;
}

export function InlineAddTaskForm({ onTaskAdded }: InlineAddTaskFormProps) {
  const [loading, setLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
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

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    updateFormField('title', value);
    if (value && !isExpanded) {
      setIsExpanded(true);
    }
  };

  const handleCancel = () => {
    resetForm();
    setIsExpanded(false);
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

      // Reset form
      resetForm();
      setIsExpanded(false);
      onTaskAdded();
      
    } catch (error) {
      console.error('Error creating task:', error);
      alert('Failed to create task. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-4">
      <Card className="shadow-sm">
        <CardContent className="p-4 space-y-3">
        <form onSubmit={handleSubmit} className="space-y-3">
        {/* Main task input */}
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Input
              value={formData.title}
              onChange={handleTitleChange}
              placeholder="Task name"
              className="border-none shadow-none text-xl font-semibold px-0 h-auto py-2 placeholder:text-muted-foreground/60"
            />
          </div>
        </div>

        {/* Description input - only show when expanded */}
        {isExpanded && (
          <div className="space-y-3">
            <div className="ml-0">
              <Input
                value={formData.description}
                onChange={(e) => updateFormField('description', e.target.value)}
                placeholder="Description"
                className="border-none shadow-none text-sm px-0 h-auto py-1 placeholder:text-muted-foreground/60"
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
                  className="border-none shadow-none text-sm px-0 h-auto py-1 placeholder:text-muted-foreground/60 flex-1"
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
          </div>
        )}

        {/* Quick action buttons - only show when expanded */}
        {isExpanded && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <DateSelector
                value={formData.deadline}
                onChange={(value) => updateFormField('deadline', value)}
                placeholder="Today"
              />
              <TimeSelector
                value={parseInt(formData.estimatedTime) || undefined}
                onChange={(value) => handleEstimatedTimeChange(value.toString())}
                placeholder="Time"
              />
            </div>

            <div className="flex items-center gap-2">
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
                type="submit"
                size="sm"
                disabled={!formData.title.trim() || loading || !!estimatedTimeError}
                className="h-8 px-3 text-xs"
              >
                {loading ? 'Creating...' : 'Add task'}
              </Button>
            </div>
          </div>
        )}
        </form>
        </CardContent>
      </Card>
    </div>
  );
}
