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
    <div className="flex flex-wrap gap-1 mt-2">
      {tagArray.map((tag, index) => (
        <span 
          key={index}
          className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
            variant === 'editable' ? 'bg-gray-100 text-gray-800' : getTagColor(tag)
          }`}
        >
          {tag}
          {variant === 'editable' && onRemoveTag && (
            <button
              type="button"
              onClick={() => onRemoveTag(tag)}
              className="hover:bg-gray-200 rounded-full p-0.5"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </span>
      ))}
    </div>
  );
}
