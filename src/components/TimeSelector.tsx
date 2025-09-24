'use client';

import { useState } from 'react';
import { Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface TimeSelectorProps {
  value?: number;
  onChange: (value: number) => void;
  placeholder?: string;
}

const timeOptions = [
  { minutes: 5, label: '5min' },
  { minutes: 15, label: '15min' },
  { minutes: 30, label: '30min' },
  { minutes: 60, label: '1h' },
  { minutes: 90, label: '1h 30min' },
  { minutes: 120, label: '2h' },
  { minutes: 150, label: '2h 30min' },
];

export function TimeSelector({ value, onChange, placeholder = 'Time' }: TimeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleTimeSelect = (minutes: number) => {
    onChange(minutes);
    setIsOpen(false);
  };

  const getDisplayText = () => {
    if (!value) return placeholder;
    
    const option = timeOptions.find(opt => opt.minutes === value);
    return option ? option.label : `${value}min`;
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-xs text-muted-foreground hover:text-foreground border border-border justify-start"
        >
          <Clock className="h-3 w-3 mr-1" />
          {getDisplayText()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-48 p-2" align="start" side="bottom">
        <div className="space-y-1">
          {timeOptions.map((option) => (
            <Button
              key={option.minutes}
              variant="ghost"
              onClick={() => handleTimeSelect(option.minutes)}
              className="w-full justify-start text-sm font-normal h-8 px-2"
            >
              <Clock className="h-3 w-3 mr-2" />
              <span>{option.label}</span>
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
