export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export interface MapSectionProps {
  region: MapRegion | null;
  staticPreviewUrl: string | null;
  formattedAddress?: string | null;
  onOpenMaps: () => void;
}
