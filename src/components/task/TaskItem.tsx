'use client';

import { Check, Clock, Calendar, GripVertical } from 'lucide-react';
import { Task } from '@/types/task';
import { TagDisplay } from '@/components/tags';
import { formatMinutes } from '@/lib/timeUtils';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TaskItemProps {
  task: Task;
  onMarkComplete: (taskId: string) => void;
  onEdit: (task: Task) => void;
}

/**
 * Individual task item component
 * Displays a single task with completion button, title, and metadata
 */
export function TaskItem({ 
  task, 
  onMarkComplete, 
  onEdit
}: TaskItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `task-${task.$id}` });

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
        
        {/* Completion Circle */}
        <button
          onClick={() => onMarkComplete(task.$id)}
          className="mt-0.5 w-5 h-5 rounded-full border-2 border-muted-foreground hover:border-primary hover:bg-primary/10 transition-colors flex items-center justify-center flex-shrink-0 group"
          aria-label={`Mark "${task.title}" as complete`}
        >
          <Check className="h-2.5 w-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
        
        {/* Task Content - Clickable */}
        <div 
          className="flex-1 cursor-pointer hover:opacity-75 transition-opacity"
          onClick={() => onEdit(task)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onEdit(task);
            }
          }}
        >
          <div className="space-y-1">
            {/* Title */}
            <div>
              <h3 className="text-base font-medium leading-tight">
                {task.title}
              </h3>
            </div>
        
            {/* Metadata Row */}
            <div className="flex items-center justify-between gap-3 mt-1">
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span className="font-medium">
                    {new Date(task.deadline).toLocaleDateString('en-US', {
                      month: 'short', 
                      day: 'numeric'
                    })}
                  </span>
                </div>
                
                <div className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span className="font-medium">
                    {formatMinutes(task.estimated_time)}
                  </span>
                </div>
              </div>
              
              {/* Tags */}
              {task.tags && (
                <div className="flex-shrink-0">
                  <TagDisplay tags={task.tags} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
