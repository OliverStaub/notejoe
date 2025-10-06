'use client';

import { Trash2, GripVertical, MapPin, Users } from 'lucide-react';
import { Activity } from '@/types/activity';
import { TagDisplay } from '@/components/tags';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';

interface ActivityItemProps {
  activity: Activity;
  onDelete: (activityId: string) => void;
  onEdit: (activity: Activity) => void;
}

/**
 * Individual activity item component
 * Displays a single activity with all details
 */
export function ActivityItem({
  activity,
  onDelete,
  onEdit
}: ActivityItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: activity.$id });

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

        {/* Activity Content - Clickable */}
        <div
          className="flex-1 cursor-pointer hover:opacity-75 transition-opacity"
          onClick={() => onEdit(activity)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEdit(activity);
            }
          }}
        >
          <div className="space-y-1">
            {/* Title */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-medium leading-tight flex-1">
                {activity.title}
              </h3>

              {/* Tags */}
              {activity.tags && (
                <div className="flex-shrink-0">
                  <TagDisplay tags={activity.tags} />
                </div>
              )}
            </div>

            {/* Description */}
            {activity.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {activity.description}
              </p>
            )}

            {/* Metadata (location, persons) */}
            <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
              {activity.location && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  <span>{activity.location}</span>
                </div>
              )}
              {activity.persons && (
                <div className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  <span>{activity.persons}</span>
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
            onDelete(activity.$id);
          }}
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
