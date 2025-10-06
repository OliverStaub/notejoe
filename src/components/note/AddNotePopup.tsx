'use client';

import { useEffect, useState } from 'react';
import { useNoteOperations } from '@/hooks/note/useNoteOperations';
import { useNoteForm } from '@/hooks/note/useNoteForm';
import { useCollections } from '@/hooks/useCollections';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { CollectionSelector } from '@/components/task/CollectionSelector';
import { Note } from '@/types/note';
import ReactMarkdown from 'react-markdown';

interface AddNotePopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNoteAdded: () => void;
  editingNote?: Note | null;
  currentCollectionId?: string;
}

export function AddNotePopup({ open, onOpenChange, onNoteAdded, editingNote, currentCollectionId }: AddNotePopupProps) {
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const { getNoteCollections, createNote, updateNote, addNoteToCollections } = useNoteOperations();
  const { fetchCollections } = useCollections();
  const { formData, updateContent, resetForm, validateForm, getFormDataForSubmit } = useNoteForm(editingNote);
  const [collections, setCollections] = useState<import('@/types/collection').Collection[]>([]);

  // Load collections on mount
  useEffect(() => {
    const loadCollections = async () => {
      try {
        const data = await fetchCollections();
        const flatCollections: import('@/types/collection').Collection[] = [];
        data.forEach((collection) => {
          flatCollections.push(collection);
          if (collection.children) {
            flatCollections.push(...collection.children);
          }
        });
        setCollections(flatCollections);
      } catch (error) {
        console.error('Failed to load collections:', error);
      }
    };
    if (open) {
      loadCollections();
    }
  }, [open, fetchCollections]);

  // Filter selected collections to only allow user collections (not backlog or this_sprint)
  const filterUserCollections = (collectionIds: string[]) => {
    return collectionIds.filter(id => {
      const collection = collections.find((c: import('@/types/collection').Collection) => c.$id === id);
      return collection && (collection.collection_type === 'user' || collection.collection_key === 'success');
    });
  };

  const handleCollectionChange = (collectionIds: string[]) => {
    setSelectedCollections(filterUserCollections(collectionIds));
  };

  // Load collections when editing a note
  useEffect(() => {
    const loadNoteCollections = async () => {
      if (open && editingNote) {
        try {
          const collectionIds = await getNoteCollections(editingNote.$id);
          setSelectedCollections(collectionIds);
        } catch (error) {
          console.error('Failed to load note collections:', error);
        }
      }
    };
    loadNoteCollections();
  }, [open, editingNote, getNoteCollections]);

  // Reset form and preselect current collection for new notes
  useEffect(() => {
    if (open && !editingNote) {
      resetForm();
      // Preselect the current collection if it's a user collection
      if (currentCollectionId) {
        const collection = collections.find((c: import('@/types/collection').Collection) => c.$id === currentCollectionId);
        if (collection && (collection.collection_type === 'user' || collection.collection_key === 'success')) {
          setSelectedCollections([currentCollectionId]);
        } else {
          setSelectedCollections([]);
        }
      } else {
        setSelectedCollections([]);
      }
    }
  }, [open, editingNote, resetForm, currentCollectionId, collections]);

  const handleSubmit = async () => {
    const validation = validateForm();
    if (!validation.isValid) {
      alert(validation.error);
      return;
    }

    try {
      setLoading(true);
      const noteData = getFormDataForSubmit();

      if (editingNote) {
        // Update existing note
        await updateNote(editingNote.$id, noteData);

        // Handle collection changes if needed
        // This is a simple approach - you might want more sophisticated logic
        await addNoteToCollections(editingNote.$id, selectedCollections);
      } else {
        // Create new note and add to collections
        await createNote(noteData, selectedCollections);
      }

      onNoteAdded();
      onOpenChange(false);
      resetForm();
      setSelectedCollections([]);
    } catch (error) {
      console.error('Failed to save note:', error);
      alert(error instanceof Error ? error.message : 'Failed to save note');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
    resetForm();
    setSelectedCollections([]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 gap-0 bg-card" showCloseButton={false}>
        <DialogTitle className="sr-only">{editingNote ? 'Edit Note' : 'Add Note'}</DialogTitle>
        <div className="p-4 space-y-2">
          {/* Preview toggle */}
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowPreview(!showPreview)}
              className="h-8 px-3 text-xs"
            >
              {showPreview ? 'Edit' : 'Preview'}
            </Button>
          </div>

          {/* Content area */}
          {showPreview ? (
            <div className="prose prose-sm max-w-none min-h-[200px] p-4 border rounded-md">
              <ReactMarkdown>{formData.content || '*No content*'}</ReactMarkdown>
            </div>
          ) : (
            <Textarea
              value={formData.content}
              onChange={(e) => updateContent(e.target.value)}
              placeholder="Write your note in markdown..."
              className="min-h-[200px] resize-none font-mono text-sm"
              autoFocus
            />
          )}

          {/* Collection selector */}
          <div className="flex items-start gap-1 pt-1 flex-wrap">
            <CollectionSelector
              value={selectedCollections}
              onChange={handleCollectionChange}
              placeholder="Collections"
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              disabled={loading}
              className="h-8 px-3 text-xs"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              size="sm"
              disabled={!formData.content.trim() || loading}
              className="h-8 px-4 text-xs"
            >
              {loading ? (editingNote ? 'Updating...' : 'Creating...') : (editingNote ? 'Update note' : 'Add note')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
