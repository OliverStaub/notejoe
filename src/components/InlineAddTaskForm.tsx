'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DateSelector } from '@/components/DateSelector';
import { Clock, Tag } from 'lucide-react';

interface InlineAddTaskFormProps {
  onTaskAdded: () => void;
}

export function InlineAddTaskForm({ onTaskAdded }: InlineAddTaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    if (e.target.value && !isExpanded) {
      setIsExpanded(true);
    }
  };

  const handleCancel = () => {
    setTitle('');
    setDescription('');
    setDeadline('');
    setIsExpanded(false);
  };

  return (
    <div className="pt-4">
      <Card className="shadow-sm">
        <CardContent className="p-4 space-y-3">
        {/* Main task input */}
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Input
              value={title}
              onChange={handleTitleChange}
              placeholder="Task name"
              className="border-none shadow-none text-xl font-semibold px-0 h-auto py-2 placeholder:text-muted-foreground/60"
            />
          </div>
        </div>

        {/* Description input - only show when expanded */}
        {isExpanded && (
          <div className="ml-0">
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description"
              className="border-none shadow-none text-sm px-0 h-auto py-1 placeholder:text-muted-foreground/60"
            />
          </div>
        )}

        {/* Quick action buttons - only show when expanded */}
        {isExpanded && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <DateSelector
                value={deadline}
                onChange={setDeadline}
                placeholder="Today"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground"
              >
                <Tag className="h-3 w-3 mr-1" />
                Labels
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground"
              >
                <Clock className="h-3 w-3 mr-1" />
                Time
              </Button>
            </div>

            <div className="flex items-center gap-2">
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
                type="submit"
                size="sm"
                disabled={!title.trim()}
                className="h-8 px-3 text-xs"
              >
                Add task
              </Button>
            </div>
          </div>
        )}
        </CardContent>
      </Card>
    </div>
  );
}
