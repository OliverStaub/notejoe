'use client';

import { GripVertical, MoreVertical } from 'lucide-react';
import { Note } from '@/types/note';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ReactMarkdown from 'react-markdown';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

interface NoteItemProps {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (noteId: string) => void;
}

/**
 * Individual note item component
 * Displays a single note with markdown content and context menu
 */
export function NoteItem({
  note,
  onEdit,
  onDelete
}: NoteItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: `note-${note.$id}` });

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

        {/* Note Content */}
        <div className="flex-1 min-w-0">
          <div
            className="prose prose-sm max-w-none line-clamp-8 cursor-pointer hover:opacity-75 transition-opacity"
            onClick={() => onEdit(note)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onEdit(note);
              }
            }}
          >
            <ReactMarkdown>{note.content}</ReactMarkdown>
          </div>
        </div>

        {/* Context Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
              aria-label="Note options"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => onDelete(note.$id)}
              className="text-destructive focus:text-destructive"
            >
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
