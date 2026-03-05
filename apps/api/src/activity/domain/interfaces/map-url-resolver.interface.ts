export interface ResolvedMapLocation {
  name: string | null;
  address: string;
  latitude: number;
  longitude: number;
  resolvedUrl: string;
}

export abstract class MapUrlResolverInterface {
  abstract resolve(url: string): Promise<ResolvedMapLocation>;
}
