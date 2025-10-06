'use client';

import { useEffect, useState } from 'react';
import { Activity } from '@/types/activity';
import { useActivityOperations } from '@/hooks';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ActivityPlanningProps {
  refreshKey?: number;
}

/**
 * Activity planning component
 * Calendar-based interface for planning activities on specific dates
 */
export function ActivityPlanning({ refreshKey }: ActivityPlanningProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [activities, setActivities] = useState<Activity[]>([]);
  const [plannedActivities, setPlannedActivities] = useState<{ date: string; activities: Activity[] }[]>([]);
  const [activitiesForDate, setActivitiesForDate] = useState<Activity[]>([]);
  const [selectedActivityId, setSelectedActivityId] = useState<string>('');

  const { loading, fetchActivities, fetchActivitiesForDate, fetchPlannedActivities, planActivity, unplanActivity } = useActivityOperations();

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  useEffect(() => {
    loadActivitiesForDate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  /**
   * Load all activities and planned activities
   */
  const loadData = async () => {
    try {
      const [allActivities, planned] = await Promise.all([
        fetchActivities(),
        fetchPlannedActivities()
      ]);
      setActivities(allActivities);
      setPlannedActivities(planned);
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  };

  /**
   * Load activities for the selected date
   */
  const loadActivitiesForDate = async () => {
    try {
      const dateStr = selectedDate.toISOString();
      const activitiesForDay = await fetchActivitiesForDate(dateStr);
      setActivitiesForDate(activitiesForDay);
    } catch (err) {
      console.error('Failed to load activities for date:', err);
    }
  };

  /**
   * Handle planning an activity for the selected date
   */
  const handlePlanActivity = async () => {
    if (!selectedActivityId) return;

    try {
      const dateStr = selectedDate.toISOString();
      await planActivity(selectedActivityId, dateStr);

      // Reload data
      await Promise.all([loadActivitiesForDate(), loadData()]);

      // Reset selection
      setSelectedActivityId('');
    } catch (err) {
      console.error('Failed to plan activity:', err);
      alert(err instanceof Error ? err.message : 'Failed to plan activity');
    }
  };

  /**
   * Handle removing an activity from the selected date
   */
  const handleUnplanActivity = async (activityId: string) => {
    try {
      const dateStr = selectedDate.toISOString();
      await unplanActivity(activityId, dateStr);

      // Reload data
      await Promise.all([loadActivitiesForDate(), loadData()]);
    } catch (err) {
      console.error('Failed to unplan activity:', err);
      alert('Failed to remove activity from this date');
    }
  };

  return (
    <div className="space-y-6">
      {/* Calendar */}
      <div className="flex justify-center">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => date && setSelectedDate(date)}
          className="rounded-md border"
        />
      </div>

      {/* Plan Activity for Selected Date */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">
          Plan for {format(selectedDate, 'MMM d, yyyy')}
        </h3>

        {/* Activity Selector */}
        <div className="flex gap-2">
          <Select value={selectedActivityId} onValueChange={setSelectedActivityId}>
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Select an activity to plan" />
            </SelectTrigger>
            <SelectContent>
              {activities.map((activity) => (
                <SelectItem key={activity.$id} value={activity.$id}>
                  {activity.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            onClick={handlePlanActivity}
            disabled={!selectedActivityId || loading}
            size="sm"
          >
            Plan
          </Button>
        </div>

        {/* Activities Planned for Selected Date */}
        <div className="space-y-2">
          {activitiesForDate.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activities planned for this date.</p>
          ) : (
            <div className="space-y-2">
              {activitiesForDate.map((activity) => (
                <div
                  key={activity.$id}
                  className="flex items-center justify-between p-3 bg-muted/20 rounded-md"
                >
                  <div>
                    <p className="font-medium">{activity.title}</p>
                    {activity.description && (
                      <p className="text-sm text-muted-foreground line-clamp-1">
                        {activity.description}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleUnplanActivity(activity.$id)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* All Planned Activities (sorted by date) */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          Upcoming Planned Activities
        </h3>

        {plannedActivities.length === 0 ? (
          <p className="text-sm text-muted-foreground">No activities planned yet.</p>
        ) : (
          <div className="space-y-4">
            {plannedActivities.map(({ date, activities: activitiesForDay }) => (
              <div key={date} className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">
                  {format(new Date(date), 'EEEE, MMM d, yyyy')}
                </h4>
                <div className="space-y-1 pl-4">
                  {activitiesForDay.map((activity) => (
                    <div
                      key={activity.$id}
                      className="text-sm p-2 bg-muted/10 rounded"
                    >
                      {activity.title}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
