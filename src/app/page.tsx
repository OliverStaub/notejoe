'use client';

import { useState, useEffect, useRef } from 'react';
import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout';
import {
  TaskList,
  TaskListRef,
  MobileAddTaskSheet,
  AddTaskPopup
} from '@/components/task';
import { AddNotePopup } from '@/components/note/AddNotePopup';
import { MobileAddNoteSheet } from '@/components/note/MobileAddNoteSheet';
import {
  SuccessList,
  MobileAddSuccessSheet,
  AddSuccessPopup
} from '@/components/success';
import {
  ActivityTabs,
  MobileAddActivitySheet,
  AddActivityPopup
} from '@/components/activity';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Task } from '@/types/task';
import { Note } from '@/types/note';
import { Success } from '@/types/success';
import { Activity } from '@/types/activity';
import { KEYBOARD_SHORTCUTS, UI_CONSTANTS } from '@/lib/constants';
import { CollectionDialog } from '@/components/collections/CollectionDialog';
import { DeleteCollectionDialog } from '@/components/collections/DeleteCollectionDialog';
import { CollectionWithChildren, Collection } from '@/types/collection';
import { useCollections } from '@/hooks/useCollections';
import { useNoteOperations } from '@/hooks/note/useNoteOperations';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  pointerWithin,
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';

export default function TasksPage() {
  const { user } = useAuth();
  const taskListRef = useRef<TaskListRef>(null);
  const [taskListKey, setTaskListKey] = useState(0);
  const [successListKey, setSuccessListKey] = useState(0);
  const [activityListKey, setActivityListKey] = useState(0);
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [openInNoteMode, setOpenInNoteMode] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editingSuccess, setEditingSuccess] = useState<Success | null>(null);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [isAddNotePopupOpen, setIsAddNotePopupOpen] = useState(false);
  const [isMobileNoteSheetOpen, setIsMobileNoteSheetOpen] = useState(false);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string>();
  const [isCollectionDialogOpen, setIsCollectionDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [collectionToDelete, setCollectionToDelete] = useState<Collection | null>(null);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [collections, setCollections] = useState<CollectionWithChildren[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [draggingItemType, setDraggingItemType] = useState<'task' | 'note' | null>(null);
  const { fetchCollections, deleteCollectionWithTasks, updateCollection, addTaskToCollection, removeTaskFromCollection } = useCollections();
  const { addNoteToCollections, removeNoteFromCollection } = useNoteOperations();

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragStart = (event: DragStartEvent) => {
    const id = event.active.id.toString();
    setActiveTaskId(id);

    // Determine if dragging a task or note based on ID prefix
    if (id.startsWith('task-')) {
      setDraggingItemType('task');
    } else if (id.startsWith('note-')) {
      setDraggingItemType('note');
    }
  };

  // Determine if we're in the success or activity collections
  const selectedCollection = collections.find(c => c.id === selectedCollectionId);
  const isSuccessCollection = selectedCollection?.collection_key === 'success';
  const isActivityCollection = selectedCollection?.collection_key === 'activity';

  // Determine if we should show "Add note" button (only for user collections, not system collections)
  const isSystemCollection = selectedCollection?.collection_key === 'backlog' ||
                             selectedCollection?.collection_key === 'this_sprint' ||
                             selectedCollection?.collection_key === 'success' ||
                             selectedCollection?.collection_key === 'activity';
  const showAddNoteButton = !isSystemCollection && selectedCollection?.collection_type === 'user';

  // Load collections and auto-select this sprint
  useEffect(() => {
    const loadCollections = async () => {
      // Wait for user to be authenticated
      if (!user) return;

      try {
        const cols = await fetchCollections();
        setCollections(cols);

        // Auto-select This Sprint collection if no collection is selected
        if (!selectedCollectionId) {
          const sprintCollection = cols.find(c => c.collection_key === 'this_sprint');
          const backlogCollection = cols.find(c => c.collection_key === 'backlog');
          if (sprintCollection) {
            setSelectedCollectionId(sprintCollection.id);
          } else if (backlogCollection) {
            setSelectedCollectionId(backlogCollection.id);
          }
        }
      } catch (error) {
        console.error('Failed to load collections:', error);
      }
    };
    loadCollections();
  }, [fetchCollections, user, selectedCollectionId]);

  // Handle keyboard shortcut for desktop
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === KEYBOARD_SHORTCUTS.ADD_TASK && !e.ctrlKey && !e.metaKey && !e.altKey) {
        // Only trigger if not focused on an input element and on desktop
        const target = e.target as HTMLElement;
        if (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') {
          // Check if we're on desktop
          if (window.innerWidth >= UI_CONSTANTS.MOBILE_BREAKPOINT) {
            e.preventDefault();
            setIsAddPopupOpen(true);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleTaskAdded = () => {
    setTaskListKey(prev => prev + 1);
  };

  const handleNoteAdded = () => {
    setTaskListKey(prev => prev + 1);
  };

  const handleSuccessAdded = () => {
    setSuccessListKey(prev => prev + 1);
  };

  const handleActivityAdded = () => {
    setActivityListKey(prev => prev + 1);
  };

  const handleAddNoteClick = () => {
    setOpenInNoteMode(true);
    if (window.innerWidth < UI_CONSTANTS.MOBILE_BREAKPOINT) {
      setIsMobileSheetOpen(true);
    } else {
      setIsAddPopupOpen(true);
    }
  };

  const handleCollectionDialogSuccess = async () => {
    // Reload collections
    try {
      const cols = await fetchCollections();
      setCollections(cols);
      setEditingCollection(null); // Reset editing state
    } catch (error) {
      console.error('Failed to reload collections:', error);
    }
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    // Check if we're on mobile to open appropriate dialog
    if (window.innerWidth < UI_CONSTANTS.MOBILE_BREAKPOINT) {
      setIsMobileSheetOpen(true);
    } else {
      setIsAddPopupOpen(true);
    }
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    // Check if we're on mobile to open appropriate dialog
    if (window.innerWidth < UI_CONSTANTS.MOBILE_BREAKPOINT) {
      setIsMobileNoteSheetOpen(true);
    } else {
      setIsAddNotePopupOpen(true);
    }
  };

  const handleEditSuccess = (success: Success) => {
    setEditingSuccess(success);
    // Check if we're on mobile to open appropriate dialog
    if (window.innerWidth < UI_CONSTANTS.MOBILE_BREAKPOINT) {
      setIsMobileSheetOpen(true);
    } else {
      setIsAddPopupOpen(true);
    }
  };

  const handleEditActivity = (activity: Activity) => {
    setEditingActivity(activity);
    // Check if we're on mobile to open appropriate dialog
    if (window.innerWidth < UI_CONSTANTS.MOBILE_BREAKPOINT) {
      setIsMobileSheetOpen(true);
    } else {
      setIsAddPopupOpen(true);
    }
  };

  const handleEditCollectionClick = (collection: Collection) => {
    setEditingCollection(collection);
    setIsCollectionDialogOpen(true);
  };

  const handleDeleteCollectionClick = (collection: Collection) => {
    setCollectionToDelete(collection);
    setIsDeleteDialogOpen(true);
  };

  const handleToggleExpanded = async (collectionId: string) => {
    const collection = collections.find(c => c.id === collectionId);
    if (!collection) return;

    try {
      await updateCollection(collectionId, { is_expanded: !collection.is_expanded });
      // Reload collections to reflect the change
      const cols = await fetchCollections();
      setCollections(cols);
    } catch (error) {
      console.error('Failed to update collection:', error);
    }
  };

  const handleConfirmDelete = async (moveToBacklog: boolean) => {
    if (!collectionToDelete) return;

    try {
      await deleteCollectionWithTasks(collectionToDelete.id, moveToBacklog);

      // Reload collections
      const cols = await fetchCollections();
      setCollections(cols);

      // If the deleted collection was selected, select the first collection
      if (selectedCollectionId === collectionToDelete.id) {
        const sprintCollection = cols.find(c => c.collection_key === 'this_sprint');
        if (sprintCollection) {
          setSelectedCollectionId(sprintCollection.id);
        } else if (cols.length > 0) {
          setSelectedCollectionId(cols[0].id);
        } else {
          setSelectedCollectionId(undefined);
        }
      }

      // Reload tasks
      setTaskListKey(prev => prev + 1);
    } catch (error) {
      console.error('Failed to delete collection:', error);
      alert(error instanceof Error ? error.message : 'Failed to delete collection');
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTaskId(null);
    setDraggingItemType(null);

    if (!over || active.id === over.id) {
      return;
    }

    const activeId = active.id.toString();
    const overId = over.id.toString();

    // Determine item type and actual ID (strip prefix)
    const isTask = activeId.startsWith('task-');
    const isNote = activeId.startsWith('note-');
    const actualItemId = activeId.replace(/^(task|note)-/, '');

    // Check if we're dropping onto a collection
    if (overId.startsWith('collection-')) {
      const targetCollectionId = overId.replace('collection-', '');
      const targetCollection = collections.find(c => c.id === targetCollectionId);

      // Validate drop target
      if (targetCollection?.collection_key === 'success' || targetCollection?.collection_key === 'activity') {
        // Don't allow tasks/notes to be dropped into success or activity collections
        return;
      }

      // Only move if dropping onto a different collection
      if (targetCollectionId !== selectedCollectionId) {
        try {
          // Add to new collection (ignore if already there)
          try {
            if (isTask) {
              await addTaskToCollection(actualItemId, targetCollectionId);
            } else if (isNote) {
              await addNoteToCollections(actualItemId, [targetCollectionId]);
            }
          } catch (addError) {
            // Ignore "already in collection" errors
            if (!(addError instanceof Error && addError.message.includes('already in this collection'))) {
              throw addError;
            }
          }

          // Remove from current collection if one is selected
          if (selectedCollectionId) {
            if (isTask) {
              await removeTaskFromCollection(actualItemId, selectedCollectionId);
            } else if (isNote) {
              await removeNoteFromCollection(actualItemId, selectedCollectionId);
            }
          }

          // Refresh the task list to show updated state
          setTaskListKey(prev => prev + 1);
        } catch (error) {
          console.error('Failed to move item to collection:', error);
          alert('Failed to move item to collection');
        }
      }
    } else {
      // Reordering items within the list
      if (!taskListRef.current) return;

      // The reorderTasks method now expects prefixed IDs
      try {
        const tasks = taskListRef.current.getTasks();
        const oldIndex = tasks.findIndex(t => `task-${t.id}` === activeId);
        const newIndex = tasks.findIndex(t => `task-${t.id}` === overId || `note-${t.id}` === overId);

        if (oldIndex !== -1 && newIndex !== -1) {
          const newTasks = arrayMove(tasks, oldIndex, newIndex);
          // Convert back to prefixed IDs for reorderTasks
          const taskIds = newTasks.map(t => `task-${t.id}`);
          await taskListRef.current.reorderTasks(taskIds);
        } else {
          // Try to reorder using the active and over IDs directly
          await taskListRef.current.reorderTasks([activeId, overId]);
        }
      } catch (error) {
        console.error('Failed to reorder items:', error);
        alert('Failed to reorder items. Please try again.');
        setTaskListKey(prev => prev + 1); // Reload tasks
      }
    }
  };

  const handleDragCancel = () => {
    setActiveTaskId(null);
    setDraggingItemType(null);
  };

  // Get the active task for the drag overlay
  const activeTask = activeTaskId && taskListRef.current
    ? taskListRef.current.getTasks().find(t => t.id === activeTaskId)
    : null;

  const welcomeMessage = user ? `Welcome back, ${user.user_metadata?.full_name || user.email}!` : undefined;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <AuthenticatedLayout
      title="notejoe"
      subtitle={welcomeMessage}
      onAddTaskClick={() => { setOpenInNoteMode(false); setIsAddPopupOpen(true); }}
      onAddNoteClick={handleAddNoteClick}
      addButtonText={isSuccessCollection ? 'Add success' : isActivityCollection ? 'Add activity' : 'Add task'}
      showAddNoteButton={showAddNoteButton}
      draggingItemType={draggingItemType}
      collections={collections}
      selectedCollectionId={selectedCollectionId}
      onCollectionSelect={setSelectedCollectionId}
      onAddCollection={() => {
        setEditingCollection(null);
        setIsCollectionDialogOpen(true);
      }}
      onEditCollection={handleEditCollectionClick}
      onDeleteCollection={handleDeleteCollectionClick}
      onToggleExpanded={handleToggleExpanded}
    >
      {/* Conditionally render TaskList, SuccessList, or ActivityTabs */}
      {isSuccessCollection ? (
        <SuccessList
          key={successListKey}
          onEditSuccess={handleEditSuccess}
          refreshKey={successListKey}
        />
      ) : isActivityCollection ? (
        <ActivityTabs
          key={activityListKey}
          onEditActivity={handleEditActivity}
          refreshKey={activityListKey}
        />
      ) : (
        <TaskList
          ref={taskListRef}
          key={taskListKey}
          onEditTask={handleEditTask}
          onEditNote={handleEditNote}
          selectedCollectionId={selectedCollectionId}
        />
      )}

      {/* Floating add button for mobile */}
      <Button
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg z-10"
        size="icon"
        onClick={() => setIsMobileSheetOpen(true)}
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Mobile sheets - conditional based on collection type */}
      {isSuccessCollection ? (
        <MobileAddSuccessSheet
          open={isMobileSheetOpen}
          onOpenChange={(open) => {
            setIsMobileSheetOpen(open);
            if (!open) setEditingSuccess(null);
          }}
          onSuccessAdded={handleSuccessAdded}
          editingSuccess={editingSuccess}
        />
      ) : isActivityCollection ? (
        <MobileAddActivitySheet
          open={isMobileSheetOpen}
          onOpenChange={(open) => {
            setIsMobileSheetOpen(open);
            if (!open) setEditingActivity(null);
          }}
          onActivityAdded={handleActivityAdded}
          editingActivity={editingActivity}
        />
      ) : (
        <MobileAddTaskSheet
          open={isMobileSheetOpen}
          onOpenChange={(open) => {
            setIsMobileSheetOpen(open);
            if (!open) {
              setEditingTask(null);
              setOpenInNoteMode(false);
            }
          }}
          onTaskAdded={handleTaskAdded}
          editingTask={editingTask}
          currentCollectionId={selectedCollectionId}
          openInNoteMode={openInNoteMode}
        />
      )}

      {/* Desktop popups - conditional based on collection type */}
      {isSuccessCollection ? (
        <AddSuccessPopup
          open={isAddPopupOpen}
          onOpenChange={(open) => {
            setIsAddPopupOpen(open);
            if (!open) setEditingSuccess(null);
          }}
          onSuccessAdded={handleSuccessAdded}
          editingSuccess={editingSuccess}
        />
      ) : isActivityCollection ? (
        <AddActivityPopup
          open={isAddPopupOpen}
          onOpenChange={(open) => {
            setIsAddPopupOpen(open);
            if (!open) setEditingActivity(null);
          }}
          onActivityAdded={handleActivityAdded}
          editingActivity={editingActivity}
        />
      ) : (
        <AddTaskPopup
          open={isAddPopupOpen}
          onOpenChange={(open) => {
            setIsAddPopupOpen(open);
            if (!open) {
              setEditingTask(null);
              setOpenInNoteMode(false);
            }
          }}
          onTaskAdded={handleTaskAdded}
          editingTask={editingTask}
          currentCollectionId={selectedCollectionId}
          openInNoteMode={openInNoteMode}
        />
      )}

      {/* Note editing popups */}
      <AddNotePopup
        open={isAddNotePopupOpen}
        onOpenChange={(open) => {
          setIsAddNotePopupOpen(open);
          if (!open) setEditingNote(null);
        }}
        onNoteAdded={handleNoteAdded}
        editingNote={editingNote}
        currentCollectionId={selectedCollectionId}
      />

      <MobileAddNoteSheet
        open={isMobileNoteSheetOpen}
        onOpenChange={(open) => {
          setIsMobileNoteSheetOpen(open);
          if (!open) setEditingNote(null);
        }}
        onNoteAdded={handleNoteAdded}
        editingNote={editingNote}
        currentCollectionId={selectedCollectionId}
      />

      {/* Collection Dialog */}
      <CollectionDialog
        open={isCollectionDialogOpen}
        onOpenChange={(open) => {
          setIsCollectionDialogOpen(open);
          if (!open) setEditingCollection(null); // Reset when closing
        }}
        collection={editingCollection || undefined}
        collections={collections}
        onSuccess={handleCollectionDialogSuccess}
      />

      {/* Delete Collection Dialog */}
      <DeleteCollectionDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        collection={collectionToDelete}
        onConfirmDelete={handleConfirmDelete}
      />
    </AuthenticatedLayout>

    <DragOverlay>
      {activeTask ? (
        <div className="bg-card border border-border rounded-lg p-4 shadow-lg opacity-90">
          <h3 className="font-medium">{activeTask.title}</h3>
          {activeTask.description && (
            <p className="text-sm text-muted-foreground mt-1">{activeTask.description}</p>
          )}
        </div>
      ) : null}
    </DragOverlay>
    </DndContext>
  );
}
