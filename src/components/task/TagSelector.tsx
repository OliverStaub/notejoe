import { useState, useEffect, useCallback } from 'react';
import { Tag, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Task } from '@/types/task';
import { getTagColor, parseTagsString } from '../tags/tag-utils';
import { databases, DATABASE_ID, COLLECTIONS } from '@/lib/appwrite';
import { useAuth } from '@/contexts/AuthContext';
import { Query } from 'appwrite';

interface TagSelectorProps {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

export function TagSelector({ value, onChange, placeholder = 'Tags' }: TagSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [existingTags, setExistingTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const { user } = useAuth();

  // Fetch existing tags from database
  const fetchExistingTags = useCallback(async () => {
    if (!user) return;

    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.TASKS,
        [Query.equal('user_id', user.$id)]
      );

      // Extract unique tags from all tasks
      const allTags = new Set<string>();
      response.documents.forEach((doc) => {
        const task = doc as unknown as Task;
        if (task.tags && typeof task.tags === 'string') {
          const tagArray = parseTagsString(task.tags);
          tagArray.forEach((tag: string) => {
            if (tag && tag.trim()) {
              allTags.add(tag.trim());
            }
          });
        }
      });

      setExistingTags(Array.from(allTags).sort());
    } catch (error) {
      console.error('Failed to fetch existing tags:', error);
    }
  }, [user]);

  useEffect(() => {
    if (isOpen) {
      fetchExistingTags();
    }
  }, [isOpen, fetchExistingTags]);

  const handleToggleTag = (tag: string) => {
    if (value.includes(tag)) {
      onChange(value.filter(t => t !== tag));
    } else {
      onChange([...value, tag]);
    }
  };

  const handleAddNewTag = () => {
    const trimmedTag = newTagInput.trim();
    if (trimmedTag && !value.includes(trimmedTag)) {
      onChange([...value, trimmedTag]);
      setNewTagInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddNewTag();
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onChange(value.filter(t => t !== tagToRemove));
  };

  const getDisplayText = () => {
    if (value.length === 0) return placeholder;
    if (value.length === 1) return value[0];
    return `${value.length} tags`;
  };

  // Available tags are existing tags that aren't already selected
  const availableTags = existingTags.filter(tag => !value.includes(tag));

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground border border-border justify-start"
        >
          <Tag className="h-3 w-3 mr-1" />
          {getDisplayText()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4" align="start" side="bottom">
        <div className="space-y-3">
          {/* Selected tags */}
          {value.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium">Selected tags</div>
              <div className="flex flex-wrap gap-1.5">
                {value.map((tag) => (
                  <span
                    key={tag}
                    className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 ${
                      getTagColor(tag)
                    }`}
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:bg-black/10 rounded-full p-0.5 transition-colors"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Available existing tags */}
          {availableTags.length > 0 && (
            <div className="space-y-2">
              {value.length > 0 && <div className="border-t pt-3" />}
              <div className="text-sm font-medium">Existing tags</div>
              <ScrollArea className="h-32">
                <div className="space-y-1">
                  {availableTags.map((tag) => (
                    <Button
                      key={tag}
                      variant="ghost"
                      onClick={() => handleToggleTag(tag)}
                      className="w-full justify-start text-sm font-normal h-8 px-2"
                    >
                      <span
                        className={`px-2 py-1 rounded-md text-xs font-medium mr-2 ${
                          getTagColor(tag)
                        }`}
                      >
                        {tag}
                      </span>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          {/* Add new tag */}
          <div className="space-y-2">
            {(value.length > 0 || availableTags.length > 0) && <div className="border-t pt-3" />}
            <div className="text-sm font-medium">Add new tag</div>
            <div className="flex gap-2">
              <Input
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type tag name..."
                className="text-sm"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={handleAddNewTag}
                disabled={!newTagInput.trim()}
                className="shrink-0"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
