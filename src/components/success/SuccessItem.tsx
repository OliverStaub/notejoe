'use client';

import { Trash2, GripVertical } from 'lucide-react';
import { Success } from '@/types/success';
import { TagDisplay } from '@/components/tags';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';

interface SuccessItemProps {
  success: Success;
  onDelete: (successId: string) => void;
  onEdit: (success: Success) => void;
}

/**
 * Individual success item component
 * Displays a single success with title and tags
 */
export function SuccessItem({
  success,
  onDelete,
  onEdit
}: SuccessItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: success.$id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`py-2.5 px-1 transition-all duration-200 select-none ${
        isDragging ? 'opacity-50 scale-105 shadow-lg bg-muted/20 rounded-md' : 'opacity-100 hover:bg-muted/10'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Drag Handle */}
        <div
          className="cursor-grab active:cursor-grabbing mt-0.5 text-muted-foreground hover:text-foreground transition-colors touch-none p-1 -m-1"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </div>

        {/* Success Content - Clickable */}
        <div
          className="flex-1 cursor-pointer hover:opacity-75 transition-opacity"
          onClick={() => onEdit(success)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEdit(success);
            }
          }}
        >
          <div className="space-y-1">
            {/* Title */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-medium leading-tight flex-1">
                {success.title}
              </h3>

              {/* Tags */}
              {success.tags && (
                <div className="flex-shrink-0">
                  <TagDisplay tags={success.tags} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Delete Button */}
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(success.$id);
          }}
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
