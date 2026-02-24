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
  placeholder = 'Seleccionar fecha',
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
    <div className="flex gap-4">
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
              className="w-full justify-between font-normal"
              disabled={disabled}
            >
              {date ? date.toLocaleDateString() : placeholder}
              <ChevronDownIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[150%] overflow-hidden p-0"
            align="start"
          >
            <Calendar
              mode="single"
              selected={date}
              captionLayout="dropdown"
              fromYear={2020}
              toYear={2030}
              onSelect={(selectedDate) => {
                onSelect?.(selectedDate);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
      {showTime && (
        <div className="flex flex-col gap-3">
          <Label htmlFor={`${id || 'date-picker'}-time`} className="px-1">
            Hora
          </Label>
          <Input
            type="time"
            id={`${id || 'date-picker'}-time`}
            step="1"
            value={timeValue}
            disabled={disabled}
            onChange={(e) => onTimeChange?.(e.target.value)}
            className="w-32 bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
          />
        </div>
      )}
    </div>
  );
}
