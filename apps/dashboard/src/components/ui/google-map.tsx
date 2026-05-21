import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps';
import { cn } from '@/lib/utils';

interface GoogleMapPreviewProps {
  center: { lat: number; lng: number };
  zoom?: number;
  className?: string;
  height?: number;
  showMarker?: boolean;
}

export function GoogleMapPreview({
  center,
  zoom = 15,
  className,
  height = 192,
  showMarker = true,
}: GoogleMapPreviewProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div
        className={cn(
          'w-full rounded-lg border bg-muted/40 flex items-center justify-center text-sm text-muted-foreground',
          className,
        )}
        style={{ height }}
      >
        Configura `VITE_GOOGLE_MAPS_API_KEY` para ver el mapa.
      </div>
    );
  }

  return (
    <div
      className={cn('w-full rounded-lg overflow-hidden border', className)}
      style={{ height }}
    >
      <APIProvider apiKey={apiKey}>
        <Map
          key={`${center.lat}:${center.lng}:${zoom}`}
          defaultCenter={center}
          defaultZoom={zoom}
          gestureHandling="greedy"
          disableDefaultUI={true}
        >
          {showMarker && <Marker position={center} />}
        </Map>
      </APIProvider>
    </div>
  );
}
