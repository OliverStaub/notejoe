'use client';

import { useState, useEffect } from 'react';
import { Activity } from '@/types/activity';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { TagSelector } from '@/components/task/TagSelector';

interface ActivityFormProps {
  onSubmit: (data: {
    title: string;
    description?: string;
    location?: string;
    persons?: string;
    tags?: string;
  }) => Promise<void>;
  onCancel: () => void;
  editingActivity?: Activity | null;
  loading?: boolean;
}

/**
 * Activity form component
 * Form for creating/editing activities with all optional fields
 */
export function ActivityForm({ onSubmit, onCancel, editingActivity, loading }: ActivityFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [persons, setPersons] = useState('');
  const [tagList, setTagList] = useState<string[]>([]);

  // Populate form when editing
  useEffect(() => {
    if (editingActivity) {
      setTitle(editingActivity.title);
      setDescription(editingActivity.description || '');
      setLocation(editingActivity.location || '');
      setPersons(editingActivity.persons || '');
      setTagList(editingActivity.tags?.split(',').map(t => t.trim()).filter(Boolean) || []);
    } else {
      // Reset form for new activity
      setTitle('');
      setDescription('');
      setLocation('');
      setPersons('');
      setTagList([]);
    }
  }, [editingActivity]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('Please enter a title');
      return;
    }

    const tagsString = tagList.length > 0 ? tagList.join(', ') : undefined;

    await onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      location: location.trim() || undefined,
      persons: persons.trim() || undefined,
      tags: tagsString,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Title */}
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Activity name"
        className="border-none shadow-none text-2xl font-semibold px-0 h-auto py-0 leading-tight placeholder:text-muted-foreground/60 focus-visible:ring-0"
        autoFocus
      />

      {/* Description */}
      <Textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className="min-h-[60px] resize-none"
      />

      {/* Location */}
      <Input
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Location (optional)"
      />

      {/* Persons */}
      <Input
        value={persons}
        onChange={(e) => setPersons(e.target.value)}
        placeholder="People to do it with (optional)"
      />

      {/* Tags */}
      <div className="flex items-start gap-1 pt-1 flex-wrap">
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
          {loading ? 'Saving...' : editingActivity ? 'Update' : 'Add Activity'}
        </Button>
      </div>
    </form>
  );
}
