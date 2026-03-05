'use client';

import * as React from 'react';
import { useState, useEffect, useCallback } from 'react';
import { MapPin, Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';

interface Location {
  display_name: string;
  lat: string;
  lon: string;
  place_id: number;
}

interface LocationPickerProps {
  value?: string;
  onChange?: (location: string) => void;
  onLocationChange?: (location: Location | null) => void;
  onMapsUrlSubmit?: (url: string) => Promise<void> | void;
  placeholder?: string;
  id?: string;
  disabled?: boolean;
  isResolvingMapsUrl?: boolean;
  className?: string;
  showMap?: boolean;
}

// Debounce hook
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

export function LocationPicker({
  value = '',
  onChange,
  onLocationChange,
  onMapsUrlSubmit,
  placeholder = 'Buscar ubicación...',
  id,
  disabled = false,
  isResolvingMapsUrl = false,
  className,
  showMap = false,
}: LocationPickerProps) {
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(value);
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(
    null,
  );

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const isGoogleMapsUrl = useCallback((query: string): boolean => {
    try {
      const parsed = new URL(query.trim());
      const host = parsed.hostname.toLowerCase();
      return (
        host === 'maps.app.goo.gl' ||
        host === 'www.google.com' ||
        host === 'google.com' ||
        host.endsWith('.google.com')
      );
    } catch {
      return false;
    }
  }, []);

  const searchLocations = useCallback(async (query: string) => {
    if (!query.trim() || query.length < 3) {
      setLocations([]);
      return;
    }
    if (isGoogleMapsUrl(query)) {
      setLocations([]);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          query,
        )}&format=json&limit=5&countrycodes=ar&addressdetails=1`,
      );
      const data = await response.json();
      setLocations(data);
    } catch (error) {
      setLocations([]);
    } finally {
      setIsLoading(false);
    }
  }, [isGoogleMapsUrl]);

  useEffect(() => {
    setSearchQuery(value);
  }, [value]);

  useEffect(() => {
    if (debouncedSearchQuery && open) {
      searchLocations(debouncedSearchQuery);
    }
  }, [debouncedSearchQuery, searchLocations, open]);

  const handleLocationSelect = (location: Location) => {
    setSelectedLocation(location);
    setSearchQuery(location.display_name);
    onChange?.(location.display_name);
    onLocationChange?.(location);
    setOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setSearchQuery(newValue);
    onChange?.(newValue);

    if (isGoogleMapsUrl(newValue)) {
      setOpen(false);
      return;
    }

    // Only open popover if we have meaningful input and it's not already open
    if (newValue.length >= 2 && !open) {
      setOpen(true);
    } else if (newValue.length < 2 && open) {
      setOpen(false);
    }
  };

  const handleInputFocus = () => {
    // Only auto-open if we have enough characters
    if (searchQuery.length >= 2 && !isGoogleMapsUrl(searchQuery)) {
      setOpen(true);
    }
  };

  const submitMapsUrl = async (valueToResolve: string) => {
    const trimmed = valueToResolve.trim();
    if (!onMapsUrlSubmit || !isGoogleMapsUrl(trimmed)) {
      return;
    }
    setOpen(false);
    await onMapsUrlSubmit(trimmed);
  };

  return (
    <div className={cn('space-y-3', className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 pointer-events-none" />
            <Input
              id={id}
              value={searchQuery}
              onChange={handleInputChange}
              onFocus={handleInputFocus}
              onPaste={(event) => {
                const pastedValue = event.clipboardData.getData('text');
                if (isGoogleMapsUrl(pastedValue)) {
                  setSearchQuery(pastedValue);
                  onChange?.(pastedValue);
                  void submitMapsUrl(pastedValue);
                }
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter') return;
                if (!isGoogleMapsUrl(searchQuery)) return;
                event.preventDefault();
                void submitMapsUrl(searchQuery);
              }}
              placeholder={placeholder}
              className="pl-9"
              disabled={disabled || isResolvingMapsUrl}
            />
          </div>
        </PopoverTrigger>
        <PopoverContent
          className="w-[400px] p-0"
          side="bottom"
          align="start"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          <div className="max-h-60 overflow-y-auto">
            {isLoading ? (
              <div className="p-3 text-center text-muted-foreground text-sm">
                Buscando ubicaciones...
              </div>
            ) : locations.length > 0 ? (
              locations.map((location) => (
                <div
                  key={location.place_id}
                  className="flex items-start gap-2 p-2 hover:bg-accent cursor-pointer border-b last:border-b-0"
                  onClick={() => handleLocationSelect(location)}
                >
                  <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">
                      {location.display_name.split(',')[0]}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">
                      {location.display_name}
                    </div>
                  </div>
                </div>
              ))
            ) : debouncedSearchQuery.length >= 3 && !isLoading ? (
              <div className="p-3 text-center text-muted-foreground text-sm">
                No se encontraron ubicaciones
              </div>
            ) : (
              <div className="p-3 text-center text-muted-foreground text-sm">
                Ingresá al menos 3 caracteres para buscar
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Map Display */}
      {showMap && selectedLocation && (
        <div className="w-full h-48 bg-muted rounded-lg overflow-hidden border">
          <iframe
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${
              parseFloat(selectedLocation.lon) - 0.01
            }%2C${parseFloat(selectedLocation.lat) - 0.01}%2C${
              parseFloat(selectedLocation.lon) + 0.01
            }%2C${
              parseFloat(selectedLocation.lat) + 0.01
            }&layer=mapnik&marker=${selectedLocation.lat}%2C${
              selectedLocation.lon
            }`}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Map"
          />
        </div>
      )}
    </div>
  );
}
