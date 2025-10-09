'use client';

import { useState } from 'react';
import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout';
import {
  SuccessList,
  MobileAddSuccessSheet,
  AddSuccessPopup
} from '@/components/success';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Success } from '@/types/success';
import { UI_CONSTANTS } from '@/lib/constants';

export default function SuccessPage() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [editingSuccess, setEditingSuccess] = useState<Success | null>(null);

  const handleSuccessAdded = () => {
    setRefreshKey(prev => prev + 1);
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

  const welcomeMessage = user ? `Track your wins, ${user.user_metadata?.full_name || user.email}!` : undefined;

  return (
    <AuthenticatedLayout
      title="Success Journal"
      subtitle={welcomeMessage}
      onAddTaskClick={() => setIsAddPopupOpen(true)}
    >
      <SuccessList
        onEditSuccess={handleEditSuccess}
        refreshKey={refreshKey}
      />

      {/* Floating add button for mobile */}
      <Button
        className="md:hidden fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg z-10"
        size="icon"
        onClick={() => setIsMobileSheetOpen(true)}
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Mobile sheet */}
      <MobileAddSuccessSheet
        open={isMobileSheetOpen}
        onOpenChange={(open) => {
          setIsMobileSheetOpen(open);
          if (!open) setEditingSuccess(null);
        }}
        onSuccessAdded={handleSuccessAdded}
        editingSuccess={editingSuccess}
      />

      {/* Desktop popup */}
      <AddSuccessPopup
        open={isAddPopupOpen}
        onOpenChange={(open) => {
          setIsAddPopupOpen(open);
          if (!open) setEditingSuccess(null);
        }}
        onSuccessAdded={handleSuccessAdded}
        editingSuccess={editingSuccess}
      />
    </AuthenticatedLayout>
  );
}
