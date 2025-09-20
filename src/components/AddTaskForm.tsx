'use client';

import { useState } from 'react';
import { databases, DATABASE_ID, COLLECTIONS } from '@/lib/appwrite';
import { DateTimePicker } from '@/components/DateTimePicker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { X, Plus } from 'lucide-react';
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
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    estimatedTime: '',
    deadline: ''
  });
  const [currentTag, setCurrentTag] = useState('');
  const [tagList, setTagList] = useState<string[]>([]);
  const [estimatedTimeError, setEstimatedTimeError] = useState('');

  const handleEstimatedTimeChange = (value: string) => {
    setFormData(prev => ({ ...prev, estimatedTime: value }));
    
    // Real-time validation
    if (value === '') {
      setEstimatedTimeError('');
    } else {
      const timeNum = parseInt(value);
      if (isNaN(timeNum) || timeNum < 5) {
        setEstimatedTimeError('Minimum 5 minutes required');
      } else {
        setEstimatedTimeError('');
      }
    }
  };

  const addTag = () => {
    const trimmedTag = currentTag.trim();
    if (trimmedTag && !tagList.includes(trimmedTag)) {
      setTagList([...tagList, trimmedTag]);
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTagList(tagList.filter(tag => tag !== tagToRemove));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addTag();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.estimatedTime || !formData.deadline) {
      alert('Please fill in all required fields');
      return;
    }

    const estimatedTimeNum = parseInt(formData.estimatedTime);
    if (isNaN(estimatedTimeNum) || estimatedTimeNum < 5) {
      setEstimatedTimeError('Minimum 5 minutes required');
      return;
    }

    // Validate deadline is a valid date
    if (!formData.deadline || isNaN(Date.parse(formData.deadline))) {
      alert('Please select a valid deadline');
      return;
    }

    try {
      setLoading(true);
      
      await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        'unique()',
        {
          title: formData.title,
          description: formData.description || undefined,
          estimatedTime: estimatedTimeNum,
          deadline: formData.deadline,
          tags: tagList.join(',') || undefined,
          state: 'new'
        }
      );

      // Reset form and close dialog
      setFormData({
        title: '',
        description: '',
        estimatedTime: '',
        deadline: ''
      });
      setTagList([]);
      setCurrentTag('');
      setEstimatedTimeError('');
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
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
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
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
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
              onChange={(value) => setFormData(prev => ({ ...prev, deadline: value }))}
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
              <div className="flex flex-wrap gap-1 mt-2">
                {tagList.map((tag, index) => (
                  <span 
                    key={index}
                    className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium flex items-center gap-1"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="hover:bg-gray-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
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
