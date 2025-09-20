import { X } from 'lucide-react';
import { getTagColor, parseTagsString } from './tag-utils';

interface TagDisplayProps {
  tags: string;
  variant?: 'display' | 'editable';
  onRemoveTag?: (tag: string) => void;
}

export function TagDisplay({ tags, variant = 'display', onRemoveTag }: TagDisplayProps) {
  const tagArray = parseTagsString(tags);
  
  if (tagArray.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {tagArray.map((tag, index) => (
        <span 
          key={index}
          className={`px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1 ${
            variant === 'editable' ? 'bg-muted text-muted-foreground' : getTagColor(tag)
          }`}
        >
          {tag}
          {variant === 'editable' && onRemoveTag && (
            <button
              type="button"
              onClick={() => onRemoveTag(tag)}
              className="hover:bg-background/20 rounded-full p-0.5 transition-colors"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          )}
        </span>
      ))}
    </div>
  );
}
