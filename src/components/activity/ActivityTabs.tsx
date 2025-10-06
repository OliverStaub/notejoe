'use client';

import { useState } from 'react';
import { Activity } from '@/types/activity';
import { ActivityList } from './ActivityList';
import { ActivityPlanning } from './ActivityPlanning';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { List, Calendar } from 'lucide-react';

interface ActivityTabsProps {
  onEditActivity?: (activity: Activity) => void;
  refreshKey?: number;
}

/**
 * Activity tabs wrapper component
 * Shows two tabs: Activities List and Planning Calendar
 */
export function ActivityTabs({ onEditActivity, refreshKey }: ActivityTabsProps) {
  const [activeTab, setActiveTab] = useState<'list' | 'planning'>('list');

  return (
    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'list' | 'planning')}>
      <TabsList className="grid w-full grid-cols-2 mb-6">
        <TabsTrigger value="list" className="flex items-center gap-2">
          <List className="h-4 w-4" />
          <span>Activities</span>
        </TabsTrigger>
        <TabsTrigger value="planning" className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          <span>Planning</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="list">
        <ActivityList
          onEditActivity={onEditActivity}
          refreshKey={refreshKey}
        />
      </TabsContent>

      <TabsContent value="planning">
        <ActivityPlanning refreshKey={refreshKey} />
      </TabsContent>
    </Tabs>
  );
}
