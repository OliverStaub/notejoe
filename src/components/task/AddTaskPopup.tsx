'use client';

import { useEffect, useState } from 'react';
import { useTaskFormSubmission } from '@/hooks';
import { useCollections } from '@/hooks/useCollections';
import { useNoteOperations } from '@/hooks/note/useNoteOperations';
import { useNoteForm } from '@/hooks/note/useNoteForm';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { DateSelector } from '@/components/DateSelector';
import { TimeSelector } from '@/components/TimeSelector';
import { TagSelector } from './TagSelector';
import { CollectionSelector } from './CollectionSelector';
import { Task } from '@/types/task';
import ReactMarkdown from 'react-markdown';

interface AddTaskPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTaskAdded: () => void;
  editingTask?: Task | null;
  currentCollectionId?: string;
  openInNoteMode?: boolean;
}

export function AddTaskPopup({ open, onOpenChange, onTaskAdded, editingTask, currentCollectionId, openInNoteMode = false }: AddTaskPopupProps) {
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'task' | 'note'>('task');
  const [showPreview, setShowPreview] = useState(false);
  const [noteLoading, setNoteLoading] = useState(false);
  const [collections, setCollections] = useState<import('@/types/collection').Collection[]>([]);
  const { getTaskCollections, fetchCollections } = useCollections();
  const { createNote } = useNoteOperations();
  const noteForm = useNoteForm();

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

  const {
    formData,
    tagList,
    estimatedTimeError,
    updateFormField,
    handleEstimatedTimeChange,
    setTagList,
    loading,
    handleSubmit,
    handleCancel,
    resetForm,
  } = useTaskFormSubmission({
    onTaskAdded,
    onClose: () => onOpenChange(false),
    editingTask,
    selectedCollections,
  });

  // Load collections when editing a task
  useEffect(() => {
    const loadTaskCollections = async () => {
      if (open && editingTask) {
        try {
          const collections = await getTaskCollections(editingTask.$id);
          setSelectedCollections(collections);
        } catch (error) {
          console.error('Failed to load task collections:', error);
        }
      }
    };
    loadTaskCollections();
  }, [open, editingTask, getTaskCollections]);

  // Reset form and preselect current collection for new tasks
  useEffect(() => {
    if (open && !editingTask) {
      resetForm();
      noteForm.resetForm();
      // Set initial tab based on openInNoteMode
      setActiveTab(openInNoteMode ? 'note' : 'task');
      // Preselect the current collection for new items
      if (currentCollectionId) {
        setSelectedCollections([currentCollectionId]);
      } else {
        setSelectedCollections([]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingTask, resetForm, currentCollectionId, openInNoteMode]);

  // Filter collections for notes (only user collections)
  const filterUserCollections = (collectionIds: string[]) => {
    return collectionIds.filter(id => {
      const collection = collections.find((c: import('@/types/collection').Collection) => c.$id === id);
      return collection && (collection.collection_type === 'user' || collection.collection_key === 'success');
    });
  };

  // Check if current collection allows notes (not backlog, this_sprint, or success)
  const currentCollection = collections.find(c => c.$id === currentCollectionId);
  const isSystemCollection = currentCollection?.collection_key === 'backlog' ||
                             currentCollection?.collection_key === 'this_sprint' ||
                             currentCollection?.collection_key === 'success';
  const showNotesTab = !editingTask && !isSystemCollection;

  const handleNoteSubmit = async () => {
    const validation = noteForm.validateForm();
    if (!validation.isValid) {
      alert(validation.error);
      return;
    }

    try {
      setNoteLoading(true);
      const noteData = noteForm.getFormDataForSubmit();
      const filteredCollections = filterUserCollections(selectedCollections);

      await createNote(noteData, filteredCollections);

      onTaskAdded(); // Reuse same callback for refresh
      onOpenChange(false);
      noteForm.resetForm();
      setSelectedCollections([]);
    } catch (error) {
      console.error('Failed to save note:', error);
      alert(error instanceof Error ? error.message : 'Failed to save note');
    } finally {
      setNoteLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 gap-0 bg-card" showCloseButton={false}>
        <DialogTitle className="sr-only">{editingTask ? 'Edit Task' : 'Add Item'}</DialogTitle>
        <div className="p-4 space-y-2">
          {/* Only show tabs when creating new items (not editing tasks) and in user collections */}
          {showNotesTab ? (
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'task' | 'note')} className="w-full">
              <TabsList className="w-full grid grid-cols-2 mb-2">
                <TabsTrigger value="task">Task</TabsTrigger>
                <TabsTrigger value="note">Note</TabsTrigger>
              </TabsList>

              <TabsContent value="task" className="space-y-2 mt-0">
                <Input
                  value={formData.title}
                  onChange={(e) => updateFormField('title', e.target.value)}
                  placeholder="Task name"
                  className="border-none shadow-none text-2xl font-semibold px-0 h-auto py-0 leading-tight placeholder:text-muted-foreground/60 focus-visible:ring-0"
                  autoFocus={activeTab === 'task'}
                />

                <Input
                  value={formData.description}
                  onChange={(e) => updateFormField('description', e.target.value)}
                  placeholder="Description"
                  className="border-none shadow-none text-sm px-0 h-auto py-0 placeholder:text-muted-foreground/60 focus-visible:ring-0"
                />

                {/* Quick action buttons */}
                <div className="flex items-start gap-1 pt-1 flex-wrap">
                  <DateSelector
                    value={formData.deadline}
                    onChange={(value) => updateFormField('deadline', value)}
                    placeholder="Deadline"
                  />
                  <TimeSelector
                    value={formData.estimatedTime ? parseInt(formData.estimatedTime) : undefined}
                    onChange={(value) => handleEstimatedTimeChange(value.toString())}
                    placeholder="Time"
                  />
                  <TagSelector
                    value={tagList}
                    onChange={setTagList}
                    placeholder="Tags"
                  />
                  <CollectionSelector
                    value={selectedCollections}
                    onChange={setSelectedCollections}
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
                    disabled={!formData.title.trim() || !formData.estimatedTime || !formData.deadline || loading || !!estimatedTimeError}
                    className="h-8 px-4 text-xs"
                  >
                    {loading ? 'Creating...' : 'Add task'}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="note" className="space-y-2 mt-0">
                <div className="flex items-center justify-end gap-2 mb-2">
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

                {showPreview ? (
                  <div className="prose prose-sm max-w-none min-h-[200px] p-4 border rounded-md">
                    <ReactMarkdown>{noteForm.formData.content || '*No content*'}</ReactMarkdown>
                  </div>
                ) : (
                  <Textarea
                    value={noteForm.formData.content}
                    onChange={(e) => noteForm.updateContent(e.target.value)}
                    placeholder="Write your note in markdown..."
                    className="min-h-[200px] resize-none font-mono text-sm"
                    autoFocus={activeTab === 'note'}
                  />
                )}

                <div className="flex items-start gap-1 pt-1 flex-wrap">
                  <CollectionSelector
                    value={selectedCollections}
                    onChange={setSelectedCollections}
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
                    disabled={noteLoading}
                    className="h-8 px-3 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleNoteSubmit}
                    size="sm"
                    disabled={!noteForm.formData.content.trim() || noteLoading}
                    className="h-8 px-4 text-xs"
                  >
                    {noteLoading ? 'Creating...' : 'Add note'}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            /* Editing existing task OR system collection (backlog/this_sprint/success) - show task form only */
            <>
              <Input
                value={formData.title}
                onChange={(e) => updateFormField('title', e.target.value)}
                placeholder="Task name"
                className="border-none shadow-none text-2xl font-semibold px-0 h-auto py-0 leading-tight placeholder:text-muted-foreground/60 focus-visible:ring-0"
                autoFocus
              />

              <Input
                value={formData.description}
                onChange={(e) => updateFormField('description', e.target.value)}
                placeholder="Description"
                className="border-none shadow-none text-sm px-0 h-auto py-0 placeholder:text-muted-foreground/60 focus-visible:ring-0"
              />

              {/* Quick action buttons */}
              <div className="flex items-start gap-1 pt-1 flex-wrap">
                <DateSelector
                  value={formData.deadline}
                  onChange={(value) => updateFormField('deadline', value)}
                  placeholder="Deadline"
                />
                <TimeSelector
                  value={formData.estimatedTime ? parseInt(formData.estimatedTime) : undefined}
                  onChange={(value) => handleEstimatedTimeChange(value.toString())}
                  placeholder="Time"
                />
                <TagSelector
                  value={tagList}
                  onChange={setTagList}
                  placeholder="Tags"
                />
                <CollectionSelector
                  value={selectedCollections}
                  onChange={setSelectedCollections}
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
                  disabled={!formData.title.trim() || !formData.estimatedTime || !formData.deadline || loading || !!estimatedTimeError}
                  className="h-8 px-4 text-xs"
                >
                  {loading ? (editingTask ? 'Updating...' : 'Creating...') : (editingTask ? 'Update task' : 'Add task')}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
