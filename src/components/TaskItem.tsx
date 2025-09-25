'use client';

import { Check, Clock, Calendar, GripVertical } from 'lucide-react';
import { Task } from '@/types/task';
import { TagDisplay } from '@/components/tags';
import { formatMinutes } from '@/lib/timeUtils';

interface TaskItemProps {
  task: Task;
  onMarkComplete: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDragStart?: (task: Task) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (task: Task) => void;
  isDragging?: boolean;
  onTouchStart?: (task: Task, e: React.TouchEvent) => void;
  onTouchMove?: (e: React.TouchEvent) => void;
  onTouchEnd?: (e: React.TouchEvent) => void;
}

/**
 * Individual task item component
 * Displays a single task with completion button, title, and metadata
 */
export function TaskItem({ 
  task, 
  onMarkComplete, 
  onEdit, 
  onDragStart, 
  onDragOver, 
  onDrop, 
  isDragging,
  onTouchStart,
  onTouchMove,
  onTouchEnd
}: TaskItemProps) {
  const handleDragStart = (e: React.DragEvent) => {
    // Only allow drag from the handle
    const target = e.target as HTMLElement;
    if (!target.closest('.drag-handle')) {
      e.preventDefault();
      return;
    }
    onDragStart?.(task);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    // Only allow touch drag from the handle
    const target = e.target as HTMLElement;
    if (target.closest('.drag-handle')) {
      onTouchStart?.(task, e);
    }
  };

  return (
    <div 
      className={`py-2.5 px-1 transition-all duration-200 select-none ${
        isDragging ? 'opacity-50 scale-105 shadow-lg bg-muted/20 rounded-md' : 'opacity-100 hover:bg-muted/10'
      }`}
      draggable
      onDragStart={handleDragStart}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver?.(e);
      }}
      onDrop={() => onDrop?.(task)}
      onTouchStart={handleTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex items-start gap-3">
        {/* Drag Handle */}
        <div className="cursor-grab active:cursor-grabbing mt-0.5 text-muted-foreground hover:text-foreground transition-colors drag-handle touch-none p-1 -m-1">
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
                    {formatMinutes(task.estimatedTime)}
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
