'use client';

import { AuthenticatedLayout } from '@/components/layout/AuthenticatedLayout';

export default function BudgetPage() {
  return (
    <AuthenticatedLayout
      title="Budget"
      subtitle="Manage your personal finances"
    >
      <div className="text-center py-12">
        <p className="text-muted-foreground">Budget feature coming soon!</p>
      </div>
    </AuthenticatedLayout>
  );
}
