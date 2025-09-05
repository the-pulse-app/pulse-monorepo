'use client';

import * as React from 'react';
import { ChevronDownIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface DatePickerProps {
  date?: Date;
  onSelect?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  label?: string;
  showTime?: boolean;
  timeValue?: string;
  onTimeChange?: (time: string) => void;
}

export function DatePicker({
  date,
  onSelect,
  placeholder = 'Select date',
  disabled = false,
  className,
  id,
  label,
  showTime = false,
  timeValue = '10:30:00',
  onTimeChange,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className={cn('flex gap-4', className)}>
      <div className="flex flex-col gap-3 flex-1">
        {label && (
          <Label htmlFor={id || 'date-picker'} className="px-1">
            {label}
          </Label>
        )}
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id={id || 'date-picker'}
              className={cn(
                'w-32 justify-between font-normal',
                !date && 'text-muted-foreground',
              )}
              disabled={disabled}
            >
              {date ? date.toLocaleDateString() : placeholder}
              <ChevronDownIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-auto p-0 bg-popover border"
            align="start"
          >
            <div className="bg-popover">
              <Calendar
                mode="single"
                selected={date}
                captionLayout="dropdown"
                onSelect={(selectedDate) => {
                  onSelect?.(selectedDate);
                  setOpen(false);
                }}
                initialFocus
                className="rounded-md border-0"
              />
            </div>
          </PopoverContent>
        </Popover>
      </div>
      {showTime && (
        <div className="flex flex-col gap-3">
          <Label htmlFor={`${id || 'date-picker'}-time`} className="px-1">
            Time
          </Label>
          <Input
            type="time"
            id={`${id || 'date-picker'}-time`}
            step="1"
            value={timeValue}
            onChange={(e) => onTimeChange?.(e.target.value)}
            className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
          />
        </div>
      )}
    </div>
  );
}
