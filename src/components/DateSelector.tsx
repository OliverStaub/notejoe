'use client';

import { useState } from 'react';
import { format, addDays, addWeeks, startOfWeek, endOfWeek, startOfMonth, endOfMonth, addMonths } from 'date-fns';
import { Calendar as CalendarIcon, Sun, Calendar as CalendarIconOutline, Archive, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface DateSelectorProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function DateSelector({ value, onChange, placeholder = 'Deadline' }: DateSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    value ? new Date(value) : undefined
  );

  const today = new Date();
  const tomorrow = addDays(today, 1);
  const nextWeekStart = addDays(startOfWeek(today), 7);
  const thisWeekend = endOfWeek(today);

  const quickOptions = [
    {
      label: 'Today',
      icon: <CalendarIcon className="h-4 w-4" />,
      date: today,
    },
    {
      label: 'Tomorrow',
      icon: <Sun className="h-4 w-4" />,
      date: tomorrow,
    },
    {
      label: 'This weekend',
      icon: <Archive className="h-4 w-4" />,
      date: thisWeekend,
    },
    {
      label: 'Next week',
      icon: <CalendarIconOutline className="h-4 w-4" />,
      date: nextWeekStart,
    },
    {
      label: 'No date',
      icon: <Clock className="h-4 w-4 text-muted-foreground" />,
      date: null,
    },
  ];

  const handleQuickSelect = (date: Date | null) => {
    if (date === null) {
      setSelectedDate(undefined);
      onChange('');
    } else {
      setSelectedDate(date);
      onChange(date.toISOString());
    }
    setIsOpen(false);
  };

  const handleCalendarSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date);
      onChange(date.toISOString());
      setIsOpen(false);
    }
  };

  const getDisplayText = () => {
    if (!selectedDate) return placeholder;
    
    const now = new Date();
    if (format(selectedDate, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd')) {
      return 'Today';
    }
    if (format(selectedDate, 'yyyy-MM-dd') === format(tomorrow, 'yyyy-MM-dd')) {
      return 'Tomorrow';
    }
    
    return format(selectedDate, 'MMM d');
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground border border-border justify-start"
        >
          <CalendarIcon className="h-3 w-3 mr-1" />
          {getDisplayText()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start" side="bottom">
        <div className="p-4 space-y-3">
          {/* Quick options */}
          <div className="space-y-1">
            {quickOptions.map((option) => (
              <Button
                key={option.label}
                variant="ghost"
                onClick={() => handleQuickSelect(option.date)}
                className="w-full justify-start text-sm font-normal h-8 px-2"
              >
                <span className="mr-3">{option.icon}</span>
                <span>{option.label}</span>
                {option.date && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    {option.label === 'Today' 
                      ? 'Today'
                      : option.label === 'Tomorrow'
                      ? 'Thu'
                      : format(option.date, 'EEE')
                    }
                  </span>
                )}
              </Button>
            ))}
          </div>
          
          {/* Calendar */}
          <div className="border-t pt-3">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleCalendarSelect}
              initialFocus
              className="w-full"
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
