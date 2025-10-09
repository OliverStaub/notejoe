'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar, CollectionsSidebar } from '@/components/navigation';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { LogOut, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Collection, CollectionWithChildren } from '@/types/collection';

interface AuthenticatedLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  onAddTaskClick?: () => void;
  onAddNoteClick?: () => void;
  addButtonText?: string;
  showAddNoteButton?: boolean;
  draggingItemType?: 'task' | 'note' | null;
  // Collections support (for tasks page)
  collections?: CollectionWithChildren[];
  selectedCollectionId?: string;
  onCollectionSelect?: (collectionId: string) => void;
  onAddCollection?: () => void;
  onEditCollection?: (collection: Collection) => void;
  onDeleteCollection?: (collection: Collection) => void;
  onToggleExpanded?: (collectionId: string) => void;
}

/**
 * Shared layout component for authenticated pages
 * Handles auth state, navigation, header, and common UI elements
 */
export function AuthenticatedLayout({
  children,
  title,
  subtitle,
  onAddTaskClick,
  onAddNoteClick,
  addButtonText = 'Add task',
  showAddNoteButton = false,
  draggingItemType,
  collections,
  selectedCollectionId,
  onCollectionSelect,
  onAddCollection,
  onEditCollection,
  onDeleteCollection,
  onToggleExpanded,
}: AuthenticatedLayoutProps) {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  // Determine if we should show CollectionsSidebar (tasks page) or regular Sidebar (other pages)
  const showCollectionsSidebar = onCollectionSelect && onAddCollection;

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    );
  }

  // Return null if not authenticated (router will redirect)
  if (!user) {
    return null;
  }

  return (
    <div className="h-screen bg-background flex overflow-hidden">
      {/* Sidebar for desktop */}
      {showCollectionsSidebar ? (
        <CollectionsSidebar
          selectedCollectionId={selectedCollectionId}
          onCollectionSelect={onCollectionSelect!}
          onAddCollection={onAddCollection}
          onEditCollection={onEditCollection}
          onDeleteCollection={onDeleteCollection}
          onAddTaskClick={onAddTaskClick}
          onAddNoteClick={onAddNoteClick}
          addButtonText={addButtonText}
          showAddNoteButton={showAddNoteButton}
          draggingItemType={draggingItemType}
        />
      ) : (
        <Sidebar onAddTaskClick={onAddTaskClick} />
      )}

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Fixed header */}
        <div className="px-3 py-4 border-b">
          <div className="container mx-auto max-w-2xl md:max-w-4xl">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex flex-col">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{title}</h1>
                {subtitle && (
                  <p className="text-sm text-muted-foreground">{subtitle}</p>
                )}
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <div className="container mx-auto px-3 py-4 max-w-2xl md:max-w-4xl">
            {children}
          </div>
        </div>
      </div>

      {/* Bottom navigation for mobile */}
      {showCollectionsSidebar && (
        <BottomNav
          collections={collections}
          selectedCollectionId={selectedCollectionId}
          onCollectionSelect={onCollectionSelect}
          onAddCollection={onAddCollection}
          onEditCollection={onEditCollection}
          onDeleteCollection={onDeleteCollection}
          onToggleExpanded={onToggleExpanded}
        />
      )}
    </div>
  );
}
