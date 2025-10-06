'use client';

import { useState, useEffect } from 'react';
import { Success } from '@/types/success';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { TagSelector } from '@/components/task/TagSelector';
import { Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface SuccessFormProps {
  onSubmit: (data: { title: string; tags?: string; success_date: string }) => Promise<void>;
  onCancel: () => void;
  editingSuccess?: Success | null;
  loading?: boolean;
}

/**
 * Success form component
 * Simplified form for adding/editing successes (no deadlines, estimated time, etc.)
 */
export function SuccessForm({ onSubmit, onCancel, editingSuccess, loading }: SuccessFormProps) {
  const [title, setTitle] = useState('');
  const [tagList, setTagList] = useState<string[]>([]);
  const [successDate, setSuccessDate] = useState<Date>(new Date());

  // Populate form when editing
  useEffect(() => {
    if (editingSuccess) {
      setTitle(editingSuccess.title);
      setTagList(editingSuccess.tags?.split(',').map(t => t.trim()).filter(Boolean) || []);
      setSuccessDate(new Date(editingSuccess.success_date));
    } else {
      // Reset form for new success
      setTitle('');
      setTagList([]);
      setSuccessDate(new Date());
    }
  }, [editingSuccess]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('Please enter a title');
      return;
    }

    const tagsString = tagList.length > 0 ? tagList.join(', ') : undefined;

    await onSubmit({
      title: title.trim(),
      tags: tagsString,
      success_date: successDate.toISOString(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What did you accomplish?"
        className="border-none shadow-none text-2xl font-semibold px-0 h-auto py-0 leading-tight placeholder:text-muted-foreground/60 focus-visible:ring-0"
        autoFocus
      />

      {/* Quick action buttons */}
      <div className="flex items-start gap-1 pt-1 flex-wrap">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 h-7 px-2 text-xs rounded-full"
              >
                <Calendar className="h-3 w-3" />
                {format(successDate, 'MMM d, yyyy')}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={successDate}
                onSelect={(date) => date && setSuccessDate(date)}
              />
            </PopoverContent>
          </Popover>

        <TagSelector
          value={tagList}
          onChange={setTagList}
          placeholder="+ Tags"
        />
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          disabled={loading}
          className="h-8 px-3 text-xs"
        >
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={loading} className="h-8 px-4 text-xs">
          {loading ? 'Saving...' : editingSuccess ? 'Update' : 'Add Success'}
        </Button>
      </div>
    </form>
  );
}
