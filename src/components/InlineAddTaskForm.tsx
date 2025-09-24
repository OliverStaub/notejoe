'use client';

import { useState } from 'react';
import { useTaskFormSubmission } from '@/hooks';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DateSelector } from '@/components/DateSelector';
import { TimeSelector } from '@/components/TimeSelector';
import { TagDisplay } from '@/components/tags';
import { Plus } from 'lucide-react';

interface InlineAddTaskFormProps {
  onTaskAdded: () => void;
}

export function InlineAddTaskForm({ onTaskAdded }: InlineAddTaskFormProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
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
    loading,
    handleSubmit: baseHandleSubmit,
    handleCancel: baseHandleCancel,
  } = useTaskFormSubmission({
    onTaskAdded,
    onClose: () => setIsExpanded(false),
  });

  // Custom handlers to manage expanded state
  const handleSubmit = async (e: React.FormEvent) => {
    await baseHandleSubmit(e);
  };

  const handleCancel = () => {
    baseHandleCancel();
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    updateFormField('title', value);
    if (value && !isExpanded) {
      setIsExpanded(true);
    }
  };

  return (
    <div className="pt-4">
      {/* Mobile: Direct inline form without card */}
      <div className="space-y-3 border-t border-border pt-4">
        <form onSubmit={handleSubmit} className="space-y-3">
        {/* Main task input */}
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-background border border-border rounded-lg px-3 py-2">
            <Input
              value={formData.title}
              onChange={handleTitleChange}
              placeholder="Task name"
              className="border-none shadow-none text-xl font-semibold px-0 h-auto py-0 placeholder:text-muted-foreground/60 bg-transparent"
            />
          </div>
        </div>

        {/* Description and tags - only show when expanded */}
        {isExpanded && (
          <div className="bg-background border border-border rounded-lg p-3 space-y-3">
            <div>
              <Input
                value={formData.description}
                onChange={(e) => updateFormField('description', e.target.value)}
                placeholder="Description"
                className="border-none shadow-none text-sm px-0 h-auto py-1 placeholder:text-muted-foreground/60 bg-transparent"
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
                  className="border-none shadow-none text-sm px-0 h-auto py-1 placeholder:text-muted-foreground/60 flex-1 bg-transparent"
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
            
            {/* Quick action buttons and submit */}
            <div className="flex items-center justify-between pt-2 border-t border-border">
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
          </div>
        )}        
        </form>
      </div>
    </div>
  );
}
