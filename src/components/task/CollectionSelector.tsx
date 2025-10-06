import { useState, useEffect, useCallback } from 'react';
import { FolderOpen, X, Inbox, Calendar, Target, Folder, Trophy, LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collection } from '@/types/collection';
import { useCollections } from '@/hooks/useCollections';

// Icon mapping for collections (same as sidebar)
const COLLECTION_ICONS: Record<string, LucideIcon> = {
  backlog: Inbox,
  today: Calendar,
  this_sprint: Target,
  success: Trophy,
  default: Folder
};

interface CollectionSelectorProps {
  value: string[]; // Collection IDs
  onChange: (collectionIds: string[]) => void;
  placeholder?: string;
}

export function CollectionSelector({ value, onChange, placeholder = 'Collections' }: CollectionSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [collections, setCollections] = useState<Collection[]>([]);
  const { fetchCollections } = useCollections();

  // Fetch collections when component mounts or value changes
  const loadCollections = useCallback(async () => {
    try {
      const data = await fetchCollections();
      // Flatten collections (parent + children)
      const flatCollections: Collection[] = [];
      data.forEach((collection) => {
        flatCollections.push(collection);
        if (collection.children) {
          flatCollections.push(...collection.children);
        }
      });
      setCollections(flatCollections);
    } catch (error) {
      console.error('Failed to fetch collections:', error);
    }
  }, [fetchCollections]);

  // Load collections on mount and when value changes
  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  // Reload collections when popover opens to get latest data
  useEffect(() => {
    if (isOpen) {
      loadCollections();
    }
  }, [isOpen, loadCollections]);

  const handleToggleCollection = (collectionId: string) => {
    if (value.includes(collectionId)) {
      onChange(value.filter(id => id !== collectionId));
    } else {
      onChange([...value, collectionId]);
    }
  };

  const handleRemoveCollection = (collectionId: string) => {
    onChange(value.filter(id => id !== collectionId));
  };

  const getDisplayText = () => {
    if (value.length === 0) return placeholder;
    if (value.length === 1) {
      const collection = collections.find(c => c.$id === value[0]);
      return collection?.name || placeholder;
    }
    return `${value.length} collections`;
  };

  // Available collections are those not already selected
  const availableCollections = collections.filter(c => !value.includes(c.$id));

  // Selected collections for display
  const selectedCollections = collections.filter(c => value.includes(c.$id));

  // Get icon component for a collection
  const getCollectionIcon = (collection: Collection) => {
    if (collection.collection_key && COLLECTION_ICONS[collection.collection_key]) {
      return COLLECTION_ICONS[collection.collection_key];
    }
    return COLLECTION_ICONS.default;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground border border-border justify-start"
        >
          <FolderOpen className="h-3 w-3 mr-1" />
          {getDisplayText()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4" align="start" side="bottom">
        <div className="space-y-3">
          {/* Selected collections */}
          {selectedCollections.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm font-medium">Selected collections</div>
              <div className="flex flex-wrap gap-1.5">
                {selectedCollections.map((collection) => {
                  const IconComponent = getCollectionIcon(collection);
                  return (
                    <span
                      key={collection.$id}
                      className="px-2 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 bg-secondary text-secondary-foreground"
                    >
                      <IconComponent className="h-3 w-3" />
                      {collection.name}
                      <button
                        type="button"
                        onClick={() => handleRemoveCollection(collection.$id)}
                        className="hover:bg-black/10 dark:hover:bg-white/10 rounded-full p-0.5 transition-colors"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* Available collections */}
          {availableCollections.length > 0 && (
            <div className="space-y-2">
              {selectedCollections.length > 0 && <div className="border-t pt-3" />}
              <div className="text-sm font-medium">Available collections</div>
              <ScrollArea className="h-48">
                <div className="space-y-1">
                  {availableCollections.map((collection) => {
                    const IconComponent = getCollectionIcon(collection);
                    return (
                      <Button
                        key={collection.$id}
                        variant="ghost"
                        onClick={() => handleToggleCollection(collection.$id)}
                        className="w-full justify-start text-sm font-normal h-8 px-2"
                      >
                        <IconComponent className="h-4 w-4 mr-2" />
                        {collection.name}
                      </Button>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>
          )}

          {availableCollections.length === 0 && selectedCollections.length === 0 && (
            <div className="text-sm text-muted-foreground text-center py-4">
              No collections available
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
