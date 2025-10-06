'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Inbox, Folder, ChevronRight, ChevronDown, Plus, Edit, Trash, Target, Trophy, Sparkles } from 'lucide-react';
import { CollectionWithChildren, Collection } from '@/types/collection';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

interface BottomNavProps {
  collections?: CollectionWithChildren[];
  selectedCollectionId?: string;
  onCollectionSelect?: (collectionId: string) => void;
  onAddCollection?: () => void;
  onEditCollection?: (collection: Collection) => void;
  onDeleteCollection?: (collection: Collection) => void;
  onToggleExpanded?: (collectionId: string) => void;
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
  onDelete
}: {
  collection: CollectionWithChildren;
  level?: number;
  selectedId?: string;
  onSelect: (id: string) => void;
  onToggle?: (id: string) => void;
  onEdit?: (collection: Collection) => void;
  onDelete?: (collection: Collection) => void;
}) {
  const isSelected = collection.$id === selectedId;
  const hasChildren = collection.children && collection.children.length > 0;
  const isSystem = collection.collection_type === 'system';

  const IconComponent = collection.collection_key
    ? COLLECTION_ICONS[collection.collection_key]
    : COLLECTION_ICONS.default;

  return (
    <div>
      <div
        className={cn(
          "group flex items-center gap-1 rounded-md px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground cursor-pointer",
          isSelected && "bg-accent text-accent-foreground",
          level > 0 && "ml-4"
        )}
        onClick={() => onSelect(collection.$id)}
      >
        {hasChildren && (
          <Button
            variant="ghost"
            size="sm"
            className="h-4 w-4 p-0 hover:bg-transparent"
            onClick={(e) => {
              e.stopPropagation();
              onToggle?.(collection.$id);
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

        <div className="flex items-center gap-2 flex-1">
          <IconComponent className="h-4 w-4" />
          <span className="truncate">{collection.name}</span>
        </div>

        {!isSystem && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
              >
                <span className="text-xl leading-none">⋯</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                onEdit?.(collection);
              }}>
                <Edit className="h-3 w-3 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete?.(collection);
                }}
                className="text-destructive"
              >
                <Trash className="h-3 w-3 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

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
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function BottomNav({
  collections = [],
  selectedCollectionId,
  onCollectionSelect,
  onAddCollection,
  onEditCollection,
  onDeleteCollection,
  onToggleExpanded
}: BottomNavProps) {
  const [isCollectionsOpen, setIsCollectionsOpen] = useState(false);

  // Find system collections
  const todayCollection = collections.find(c => c.collection_key === 'this_sprint');
  const backlogCollection = collections.find(c => c.collection_key === 'backlog');
  const successCollection = collections.find(c => c.collection_key === 'success');
  const activityCollection = collections.find(c => c.collection_key === 'activity');

  const handleCollectionClick = (collectionId: string) => {
    onCollectionSelect?.(collectionId);
    setIsCollectionsOpen(false);
  };

  const handleTodayClick = () => {
    if (todayCollection) {
      onCollectionSelect?.(todayCollection.$id);
    }
  };

  const handleBacklogClick = () => {
    if (backlogCollection) {
      onCollectionSelect?.(backlogCollection.$id);
    }
  };

  const handleSuccessClick = () => {
    if (successCollection) {
      onCollectionSelect?.(successCollection.$id);
    }
  };

  const handleActivityClick = () => {
    if (activityCollection) {
      onCollectionSelect?.(activityCollection.$id);
    }
  };

  return (
    <>
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t border-border z-40">
        <div className="flex items-center h-16 px-2">
          {/* Current Button */}
          <Button
            variant={selectedCollectionId === todayCollection?.$id ? 'secondary' : 'ghost'}
            className="flex-1 h-full rounded-none flex flex-col gap-1 py-2"
            onClick={handleTodayClick}
          >
            <Target className="h-5 w-5" />
            <span className="text-xs">Current</span>
          </Button>

          {/* Backlog Button */}
          <Button
            variant={selectedCollectionId === backlogCollection?.$id ? 'secondary' : 'ghost'}
            className="flex-1 h-full rounded-none flex flex-col gap-1 py-2"
            onClick={handleBacklogClick}
          >
            <Inbox className="h-5 w-5" />
            <span className="text-xs">Backlog</span>
          </Button>

          {/* Success Button */}
          <Button
            variant={selectedCollectionId === successCollection?.$id ? 'secondary' : 'ghost'}
            className="flex-1 h-full rounded-none flex flex-col gap-1 py-2"
            onClick={handleSuccessClick}
          >
            <Trophy className="h-5 w-5" />
            <span className="text-xs">Success</span>
          </Button>

          {/* Activity Button */}
          <Button
            variant={selectedCollectionId === activityCollection?.$id ? 'secondary' : 'ghost'}
            className="flex-1 h-full rounded-none flex flex-col gap-1 py-2"
            onClick={handleActivityClick}
          >
            <Sparkles className="h-5 w-5" />
            <span className="text-xs">Activity</span>
          </Button>

          {/* Collections Button */}
          <Button
            variant={isCollectionsOpen ? 'secondary' : 'ghost'}
            className="flex-1 h-full rounded-none flex flex-col gap-1 py-2"
            onClick={() => setIsCollectionsOpen(true)}
          >
            <Folder className="h-5 w-5" />
            <span className="text-xs">Collections</span>
          </Button>
        </div>
      </div>

      {/* Collections Sheet */}
      <Sheet open={isCollectionsOpen} onOpenChange={setIsCollectionsOpen}>
        <SheetContent side="bottom" className="h-[80vh] p-0">
          <SheetTitle className="sr-only">Collections</SheetTitle>
          <div className="flex flex-col h-full">
            {/* Header */}
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Collections</h2>
            </div>

            {/* Add Collection Button */}
            <div className="p-4 border-b">
              <Button
                onClick={() => {
                  onAddCollection?.();
                  setIsCollectionsOpen(false);
                }}
                className="w-full justify-start gap-2"
                variant="outline"
              >
                <Plus className="h-4 w-4" />
                Add Collection
              </Button>
            </div>

            {/* Collections List */}
            <ScrollArea className="flex-1 px-2">
              <div className="space-y-1 py-2">
                {/* System Collections - Tasks */}
                {['backlog', 'this_sprint'].map((key) => {
                  const collection = collections.find(c => c.collection_key === key);
                  return collection ? (
                    <CollectionItem
                      key={collection.$id}
                      collection={collection}
                      selectedId={selectedCollectionId}
                      onSelect={handleCollectionClick}
                      onToggle={onToggleExpanded}
                      onEdit={(col) => {
                        onEditCollection?.(col);
                        setIsCollectionsOpen(false);
                      }}
                      onDelete={(col) => {
                        onDeleteCollection?.(col);
                        setIsCollectionsOpen(false);
                      }}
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
                      onSelect={handleCollectionClick}
                      onToggle={onToggleExpanded}
                      onEdit={(col) => {
                        onEditCollection?.(col);
                        setIsCollectionsOpen(false);
                      }}
                      onDelete={(col) => {
                        onDeleteCollection?.(col);
                        setIsCollectionsOpen(false);
                      }}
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
                      onSelect={handleCollectionClick}
                      onToggle={onToggleExpanded}
                      onEdit={(col) => {
                        onEditCollection?.(col);
                        setIsCollectionsOpen(false);
                      }}
                      onDelete={(col) => {
                        onDeleteCollection?.(col);
                        setIsCollectionsOpen(false);
                      }}
                    />
                  ) : null;
                })}

                {/* Separator before user collections */}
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
                      onSelect={handleCollectionClick}
                      onToggle={onToggleExpanded}
                      onEdit={(col) => {
                        onEditCollection?.(col);
                        setIsCollectionsOpen(false);
                      }}
                      onDelete={(col) => {
                        onDeleteCollection?.(col);
                        setIsCollectionsOpen(false);
                      }}
                    />
                  ))}
              </div>
            </ScrollArea>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
