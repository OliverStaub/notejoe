'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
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
  Menu,
  Inbox,
  Calendar,
  Target,
  Folder,
  Edit,
  Trash
} from 'lucide-react';
import { useCollections } from '@/hooks/useCollections';
import { Collection, CollectionWithChildren } from '@/types/collection';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { NAV_ITEMS, isActiveRoute } from '@/lib/navigation';

interface CollectionsSidebarProps {
  selectedCollectionId?: string;
  onCollectionSelect: (collectionId: string) => void;
  onAddCollection?: () => void;
  className?: string;
  onAddTaskClick?: () => void;
}

// Icon mapping for collections
const COLLECTION_ICONS = {
  backlog: Inbox,
  today: Calendar,
  this_sprint: Target,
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
  onToggle: (id: string) => void;
  onEdit?: (collection: Collection) => void;
  onDelete?: (collection: Collection) => void;
}) {
  const isSelected = collection.$id === selectedId;
  const hasChildren = collection.children && collection.children.length > 0;
  const isSystem = collection.collection_type === 'system';
  
  // Get appropriate icon
  const IconComponent = collection.collection_key 
    ? COLLECTION_ICONS[collection.collection_key] 
    : COLLECTION_ICONS.default;
  
  return (
    <div>
      <div
        className={cn(
          "group flex items-center gap-1 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground cursor-pointer",
          isSelected && "bg-accent text-accent-foreground",
          level > 0 && "ml-4"
        )}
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
        <div
          className="flex items-center gap-2 flex-1"
          onClick={() => onSelect(collection.$id)}
        >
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
  className,
  onAddTaskClick
}: CollectionsSidebarProps) {
  const [collections, setCollections] = useState<CollectionWithChildren[]>([]);
  const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set());
  const pathname = usePathname();
  const { 
    fetchCollections, 
    updateCollection,
    deleteCollection,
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
        // Try to select "Today" by default, otherwise select first
        const todayCollection = cols.find(c => c.collection_key === 'today');
        onCollectionSelect(todayCollection ? todayCollection.$id : cols[0].$id);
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
    // TODO: Open edit dialog
    console.log('Edit collection:', collection);
  };
  
  const handleDeleteCollection = async (collection: Collection) => {
    if (confirm(`Are you sure you want to delete "${collection.name}"?`)) {
      try {
        await deleteCollection(collection.$id);
        await loadCollections();
      } catch (error) {
        alert(`Failed to delete collection: ${error}`);
      }
    }
  };
  
  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Action Buttons */}
      <div className="p-4 border-b space-y-2">
        {/* Add Task Button */}
        {onAddTaskClick && (
          <Button
            onClick={onAddTaskClick}
            className="w-full justify-start gap-2"
          >
            <Plus className="h-4 w-4" />
            Add task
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
          {collections.map((collection) => (
            <CollectionItem
              key={collection.$id}
              collection={collection}
              selectedId={selectedCollectionId}
              onSelect={onCollectionSelect}
              onToggle={handleToggleExpanded}
              onEdit={handleEditCollection}
              onDelete={handleDeleteCollection}
            />
          ))}
        </div>
      </ScrollArea>
      
      {/* Navigation */}
      <nav className="p-2 border-t">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = isActiveRoute(pathname, item.href);
          
          return (
            <Link key={item.id} href={item.href}>
              <Button
                variant={isActive ? 'secondary' : 'ghost'}
                className="w-full justify-start gap-2"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          );
        })}
      </nav>
    </div>
  );
  
  // Mobile version - Sheet trigger button (always rendered)
  const mobileButton = (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="md:hidden fixed top-4 left-4 z-50"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        {sidebarContent}
      </SheetContent>
    </Sheet>
  );
  
  // Desktop version
  const desktopSidebar = (
    <aside className={cn(
      "hidden md:flex w-64 bg-card border-r border-border",
      className
    )}>
      {sidebarContent}
    </aside>
  );
  
  return (
    <>
      {mobileButton}
      {desktopSidebar}
    </>
  );
}
