'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { DateSelector } from '@/components/DateSelector';
import { Clock, Tag } from 'lucide-react';

interface AddTaskPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskAdded: () => void;
}

export function AddTaskPopup({ open, onOpenChange, onTaskAdded }: AddTaskPopupProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setDeadline('');
    onOpenChange(false);
  };

  const handleSubmit = () => {
    // TODO: Implement task creation logic
    console.log('Creating task:', { title, description });
    handleCancel();
    onTaskAdded();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 bg-card">
        <div className="p-6 space-y-4">
          <div>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Task name"
              className="border-none shadow-none text-2xl font-semibold px-0 h-auto py-2 placeholder:text-muted-foreground/60 focus-visible:ring-0"
              autoFocus
            />
          </div>
          
          <div>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="border-none shadow-none text-sm px-0 h-auto py-1 placeholder:text-muted-foreground/60 focus-visible:ring-0"
            />
          </div>

          {/* Quick action buttons */}
          <div className="flex items-center gap-1 pt-2">
            <DateSelector
              value={deadline}
              onChange={setDeadline}
              placeholder="Schedule"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground border border-border"
            >
              <Tag className="h-3 w-3 mr-1" />
              Labels
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground border border-border"
            >
              <Clock className="h-3 w-3 mr-1" />
              Time
            </Button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              className="h-8 px-3 text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              size="sm"
              disabled={!title.trim()}
              className="h-8 px-4 text-xs"
            >
              Add task
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
