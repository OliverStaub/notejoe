'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Plus,
  ChevronRight,
  ChevronDown,
  MoreVertical,
  Inbox,
  Target,
  Folder,
  Edit,
  Trash,
  Trophy,
  Sparkles
} from 'lucide-react';
import { useCollections } from '@/hooks/useCollections';
import { Collection, CollectionWithChildren } from '@/types/collection';
import { cn } from '@/lib/utils';
import { useDroppable } from '@dnd-kit/core';

interface CollectionsSidebarProps {
  selectedCollectionId?: string;
  onCollectionSelect: (collectionId: string) => void;
  onAddCollection?: () => void;
  onEditCollection?: (collection: Collection) => void;
  onDeleteCollection?: (collection: Collection) => void;
  className?: string;
  onAddTaskClick?: () => void;
  onAddNoteClick?: () => void;
  addButtonText?: string;
  showAddNoteButton?: boolean;
  draggingItemType?: 'task' | 'note' | null;
}

// Icon mapping for collections
const COLLECTION_ICONS = {
  backlog: Inbox,
  this_sprint: Target,
  success: Trophy,
  activity: Sparkles,
  default: Folder
};

function CollectionItem({
  collection,
  level = 0,
  selectedId,
  onSelect,
  onToggle,
  onEdit,
  onDelete,
  draggingItemType
}: {
  collection: CollectionWithChildren;
  level?: number;
  selectedId?: string;
  onSelect: (id: string) => void;
  onToggle: (id: string) => void;
  onEdit?: (collection: Collection) => void;
  onDelete?: (collection: Collection) => void;
  draggingItemType?: 'task' | 'note' | null;
}) {
  const isSelected = collection.$id === selectedId;
  const hasChildren = collection.children && collection.children.length > 0;
  const isSystem = collection.collection_type === 'system';

  // Get appropriate icon
  const IconComponent = collection.collection_key
    ? COLLECTION_ICONS[collection.collection_key]
    : COLLECTION_ICONS.default;

  // Determine if drop is disabled
  // - Success collection is only for successes
  // - Activity collection is only for activities
  // - Notes cannot be dropped into system collections (backlog, this_sprint, success, activity)
  const isDropDisabled =
    collection.collection_key === 'success' ||
    collection.collection_key === 'activity' ||
    (draggingItemType === 'note' && (
      collection.collection_key === 'backlog' ||
      collection.collection_key === 'this_sprint' ||
      collection.collection_key === 'success' ||
      collection.collection_key === 'activity'
    ));

  const { setNodeRef, isOver } = useDroppable({
    id: `collection-${collection.$id}`,
    disabled: isDropDisabled,
  });

  return (
    <div>
      <div
        ref={setNodeRef}
        className={cn(
          "group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground cursor-pointer",
          isSelected && "bg-accent text-accent-foreground",
          level > 0 && "ml-4",
          isOver && !isDropDisabled && "bg-accent/50 ring-2 ring-primary",
          isOver && isDropDisabled && "opacity-50 cursor-not-allowed"
        )}
        onClick={() => onSelect(collection.$id)}
      >
        {/* Expand/Collapse button */}
        {hasChildren && (
          <Button
            variant="ghost"
            size="sm"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={(e) => {
              e.stopPropagation();
              onToggle(collection.$id);
            }}
          >
            {collection.is_expanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </Button>
        )}
        {!hasChildren && <div className="w-4" />}

        {/* Collection name and icon */}
        <div className="flex items-center gap-2 flex-1">
          <IconComponent className="h-4 w-4" />
          <span className="truncate">{collection.name}</span>
        </div>
        
        {/* Actions menu (only for user collections) */}
        {!isSystem && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit?.(collection)}>
                <Edit className="h-3 w-3 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete?.(collection)}
                className="text-destructive"
              >
                <Trash className="h-3 w-3 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      
      {/* Render children if expanded */}
      {hasChildren && collection.is_expanded && (
        <div>
          {collection.children!.map((child) => (
            <CollectionItem
              key={child.$id}
              collection={child}
              level={level + 1}
              selectedId={selectedId}
              onSelect={onSelect}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
              draggingItemType={draggingItemType}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function CollectionsSidebar({
  selectedCollectionId,
  onCollectionSelect,
  onAddCollection,
  onEditCollection,
  onDeleteCollection,
  className,
  onAddTaskClick,
  onAddNoteClick,
  addButtonText = 'Add task',
  showAddNoteButton = false,
  draggingItemType
}: CollectionsSidebarProps) {
  const [collections, setCollections] = useState<CollectionWithChildren[]>([]);
  const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set());
  const {
    fetchCollections,
    updateCollection,
    initializeUserCollections
  } = useCollections();
  
  // Load collections on mount
  const loadCollections = useCallback(async () => {
    try {
      // First ensure user has default collections
      await initializeUserCollections();
      
      // Then fetch all collections
      const cols = await fetchCollections();
      setCollections(cols);
      
      // Expand all collections by default
      const expanded = new Set<string>();
      cols.forEach(col => {
        if (col.is_expanded) {
          expanded.add(col.$id);
        }
      });
      setExpandedCollections(expanded);
      
      // Select the first collection if none selected
      if (!selectedCollectionId && cols.length > 0) {
        // Try to select "This Sprint" by default, otherwise select first
        const sprintCollection = cols.find(c => c.collection_key === 'this_sprint');
        onCollectionSelect(sprintCollection ? sprintCollection.$id : cols[0].$id);
      }
    } catch (error) {
      console.error('Failed to load collections:', error);
    }
  }, [fetchCollections, initializeUserCollections, selectedCollectionId, onCollectionSelect]);
  
  // Load collections on mount
  useEffect(() => {
    loadCollections();
  }, [loadCollections]);
  
  const handleToggleExpanded = async (collectionId: string) => {
    const newExpanded = new Set(expandedCollections);
    const isExpanded = newExpanded.has(collectionId);
    
    if (isExpanded) {
      newExpanded.delete(collectionId);
    } else {
      newExpanded.add(collectionId);
    }
    
    setExpandedCollections(newExpanded);
    
    // Update in database
    try {
      await updateCollection(collectionId, { is_expanded: !isExpanded });
      // Update local state
      setCollections(prevCollections => {
        return prevCollections.map(col => 
          updateCollectionInTree(col, collectionId, { is_expanded: !isExpanded })
        );
      });
    } catch (error) {
      console.error('Failed to update collection:', error);
    }
  };
  
  const updateCollectionInTree = (
    collection: CollectionWithChildren,
    targetId: string,
    updates: Partial<Collection>
  ): CollectionWithChildren => {
    if (collection.$id === targetId) {
      return { ...collection, ...updates };
    }
    if (collection.children) {
      return {
        ...collection,
        children: collection.children.map(child => 
          updateCollectionInTree(child, targetId, updates)
        )
      };
    }
    return collection;
  };
  
  const handleEditCollection = (collection: Collection) => {
    onEditCollection?.(collection);
  };

  const handleDeleteCollection = (collection: Collection) => {
    onDeleteCollection?.(collection);
  };
  
  // Desktop version only
  return (
    <aside className={cn(
      "hidden md:flex w-64 bg-card border-r border-border flex-col",
      className
    )}>
      {/* Action Buttons */}
      <div className="p-4 border-b space-y-2">
        {/* Add Task/Success Button */}
        {onAddTaskClick && (
          <Button
            onClick={onAddTaskClick}
            className="w-full justify-start gap-2"
          >
            <Plus className="h-4 w-4" />
            {addButtonText}
          </Button>
        )}

        {/* Add Note Button - only show for user collections */}
        {showAddNoteButton && onAddNoteClick && (
          <Button
            onClick={onAddNoteClick}
            className="w-full justify-start gap-2"
            variant="outline"
          >
            <Plus className="h-4 w-4" />
            Add note
          </Button>
        )}

        {/* Add Collection Button */}
        <Button
          onClick={onAddCollection}
          className="w-full justify-start gap-2"
          variant="outline"
        >
          <Plus className="h-4 w-4" />
          Add Collection
        </Button>
      </div>

      {/* Collections Header */}
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-sm font-semibold text-muted-foreground">COLLECTIONS</h2>
      </div>

      {/* Collections list */}
      <ScrollArea className="flex-1 px-2">
        <div className="space-y-1">
          {/* System Collections - Tasks */}
          {['backlog', 'this_sprint'].map((key) => {
            const collection = collections.find(c => c.collection_key === key);
            return collection ? (
              <CollectionItem
                key={collection.$id}
                collection={collection}
                selectedId={selectedCollectionId}
                onSelect={onCollectionSelect}
                onToggle={handleToggleExpanded}
                onEdit={handleEditCollection}
                onDelete={handleDeleteCollection}
                draggingItemType={draggingItemType}
              />
            ) : null;
          })}

          {/* Divider before Success */}
          {collections.some(c => c.collection_key === 'success') && (
            <div className="my-2 border-t border-border" />
          )}

          {/* System Collections - Successes */}
          {['success'].map((key) => {
            const collection = collections.find(c => c.collection_key === key);
            return collection ? (
              <CollectionItem
                key={collection.$id}
                collection={collection}
                selectedId={selectedCollectionId}
                onSelect={onCollectionSelect}
                onToggle={handleToggleExpanded}
                onEdit={handleEditCollection}
                onDelete={handleDeleteCollection}
                draggingItemType={draggingItemType}
              />
            ) : null;
          })}

          {/* System Collections - Activities */}
          {['activity'].map((key) => {
            const collection = collections.find(c => c.collection_key === key);
            return collection ? (
              <CollectionItem
                key={collection.$id}
                collection={collection}
                selectedId={selectedCollectionId}
                onSelect={onCollectionSelect}
                onToggle={handleToggleExpanded}
                onEdit={handleEditCollection}
                onDelete={handleDeleteCollection}
                draggingItemType={draggingItemType}
              />
            ) : null;
          })}

          {/* Separator */}
          {collections.some(c => c.collection_type === 'user') && (
            <div className="my-2 border-t border-border" />
          )}

          {/* User Collections */}
          {collections
            .filter(c => c.collection_type === 'user')
            .map((collection) => (
              <CollectionItem
                key={collection.$id}
                collection={collection}
                selectedId={selectedCollectionId}
                onSelect={onCollectionSelect}
                onToggle={handleToggleExpanded}
                onEdit={handleEditCollection}
                onDelete={handleDeleteCollection}
                draggingItemType={draggingItemType}
              />
            ))}
        </div>
      </ScrollArea>
    </aside>
  );
}
