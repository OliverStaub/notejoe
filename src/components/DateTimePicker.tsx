'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface DateTimePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function DateTimePicker({
  value,
  onChange,
  placeholder = 'Pick a date and time',
  className
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<Date | undefined>(
    value ? new Date(value) : undefined
  );
  const [time, setTime] = useState({
    hours: value ? new Date(value).getHours().toString().padStart(2, '0') : '12',
    minutes: value ? new Date(value).getMinutes().toString().padStart(2, '0') : '00'
  });

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (selectedDate) {
      setDate(selectedDate);
      const newDateTime = new Date(selectedDate);
      newDateTime.setHours(parseInt(time.hours), parseInt(time.minutes));
      onChange(newDateTime.toISOString());
    }
  };

  const handleTimeChange = (field: 'hours' | 'minutes', value: string) => {
    const newTime = { ...time, [field]: value };
    setTime(newTime);
    
    if (date) {
      const newDateTime = new Date(date);
      newDateTime.setHours(parseInt(newTime.hours), parseInt(newTime.minutes));
      onChange(newDateTime.toISOString());
    }
  };

  const formatDisplayValue = () => {
    if (!value) return placeholder;
    const dateTime = new Date(value);
    return format(dateTime, 'PPP p');
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'w-full justify-start text-left font-normal',
            !value && 'text-muted-foreground',
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {formatDisplayValue()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="p-3">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            initialFocus
          />
          <div className="mt-3 border-t pt-3">
            <Label className="text-sm font-medium mb-2 block">Time</Label>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Input
                  type="number"
                  min="0"
                  max="23"
                  value={time.hours}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(23, parseInt(e.target.value) || 0));
                    handleTimeChange('hours', val.toString().padStart(2, '0'));
                  }}
                  className="w-16 text-center"
                  placeholder="HH"
                />
                <span className="text-muted-foreground">:</span>
                <Input
                  type="number"
                  min="0"
                  max="59"
                  value={time.minutes}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(59, parseInt(e.target.value) || 0));
                    handleTimeChange('minutes', val.toString().padStart(2, '0'));
                  }}
                  className="w-16 text-center"
                  placeholder="MM"
                />
              </div>
              <span className="text-sm text-muted-foreground">
                {time.hours}:{time.minutes}
              </span>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
