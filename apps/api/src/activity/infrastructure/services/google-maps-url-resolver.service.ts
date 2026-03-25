import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import {
  MapUrlResolverInterface,
  ResolvedMapLocation,
} from '@/activity/domain/interfaces/map-url-resolver.interface';

type GeocodeResult = {
  lat: string;
  lon: string;
  display_name: string;
};

@Injectable()
export class GoogleMapsUrlResolverService extends MapUrlResolverInterface {
  private readonly logger = new Logger(GoogleMapsUrlResolverService.name);
  private readonly allowedHosts = new Set([
    'maps.app.goo.gl',
    'google.com',
    'www.google.com',
    'maps.google.com',
    'www.maps.google.com',
  ]);

  async resolve(url: string): Promise<ResolvedMapLocation> {
    this.logger.log(`Resolving map URL: ${url}`);
    const parsed = this.parseAndValidateUrl(url);
    const resolvedUrl = await this.followRedirects(parsed.toString());
    this.logger.log(`Resolved URL after redirects: ${resolvedUrl}`);
    const extracted = this.extractLocationParts(new URL(resolvedUrl));
    this.logger.log(
      `Extracted location parts: lat=${String(extracted.latitude)}, lon=${String(extracted.longitude)}, query=${String(extracted.query)}`,
    );

    if (extracted.latitude !== null && extracted.longitude !== null) {
      const reverse = await this.reverseGeocode(
        extracted.latitude,
        extracted.longitude,
      );
      const address =
        reverse?.display_name ||
        extracted.query ||
        `${extracted.latitude},${extracted.longitude}`;

      return {
        name:
          extracted.name ||
          this.getFirstAddressToken(address) ||
          extracted.query ||
          null,
        address,
        latitude: extracted.latitude,
        longitude: extracted.longitude,
        resolvedUrl,
      };
    }

    if (!extracted.query) {
      this.logger.warn(
        `Could not extract coordinates or query from URL: ${resolvedUrl}`,
      );
      throw new BadRequestException(
        'No se pudo resolver la ubicación desde esta URL de Google Maps',
      );
    }

    const geocode = await this.searchAddress(extracted.query);
    if (!geocode) {
      this.logger.warn(
        `Unable to geocode query from map URL: ${extracted.query}`,
      );
      throw new BadRequestException(
        'No se pudo geocodificar la ubicación de esta URL de Google Maps',
      );
    }

    return {
      name:
        extracted.name ||
        this.getFirstAddressToken(geocode.display_name) ||
        extracted.query,
      address: geocode.display_name,
      latitude: Number(geocode.lat),
      longitude: Number(geocode.lon),
      resolvedUrl,
    };
  }

  private parseAndValidateUrl(url: string): URL {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      throw new BadRequestException(
        'El formato de la URL del mapa no es válido',
      );
    }

    if (!this.allowedHosts.has(parsed.hostname.toLowerCase())) {
      throw new BadRequestException('Solo se admiten URLs de Google Maps');
    }

    return parsed;
  }

  private async followRedirects(url: string): Promise<string> {
    try {
      const response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        headers: {
          'User-Agent': 'Pulse API',
        },
      });
      return response.url || url;
    } catch (error) {
      this.logger.warn(`Failed to follow redirects for URL: ${url}`, error);
      throw new BadRequestException(
        'No se pudieron resolver los redireccionamientos de la URL del mapa',
      );
    }
  }

  private extractLocationParts(url: URL): {
    latitude: number | null;
    longitude: number | null;
    query: string | null;
    name: string | null;
  } {
    const decodedPath = decodeURIComponent(url.pathname);
    const atMatch = decodedPath.match(/@([^,]+),([^/]+)/);

    if (atMatch?.[1] && atMatch?.[2]) {
      const normalized = this.parseCoordinatePair(atMatch[1], atMatch[2]);
      if (normalized) {
        return {
          latitude: normalized.latitude,
          longitude: normalized.longitude,
          query: null,
          name: this.extractNameFromPath(decodedPath),
        };
      }
    }

    const pathCoords = this.extractCoordinatesFromPath(decodedPath);
    if (pathCoords) {
      return {
        latitude: pathCoords.latitude,
        longitude: pathCoords.longitude,
        query: null,
        name: this.extractNameFromPath(decodedPath),
      };
    }

    const candidates = [
      url.searchParams.get('q'),
      url.searchParams.get('query'),
      url.searchParams.get('ll'),
    ].filter((value): value is string => Boolean(value && value.trim()));

    for (const candidate of candidates) {
      const parsedCoords = this.parseCoordinates(candidate);
      if (parsedCoords) {
        return {
          latitude: parsedCoords.latitude,
          longitude: parsedCoords.longitude,
          query: null,
          name: this.extractNameFromPath(decodedPath),
        };
      }
    }

    const queryCandidate = candidates.find(
      (value) => !this.parseCoordinates(value),
    );

    return {
      latitude: null,
      longitude: null,
      query: queryCandidate ?? this.extractNameFromPath(decodedPath),
      name: this.extractNameFromPath(decodedPath),
    };
  }

  private extractCoordinatesFromPath(pathname: string): {
    latitude: number;
    longitude: number;
  } | null {
    const searchMatch = pathname.match(
      /\/maps\/search\/([^,]+)\s*,\s*([^/?]+)/i,
    );
    if (!searchMatch) {
      return null;
    }

    return this.parseCoordinatePair(searchMatch[1], searchMatch[2]);
  }

  private parseCoordinates(value: string): {
    latitude: number;
    longitude: number;
  } | null {
    const match = value.match(/([^,]+)\s*,\s*(.+)/);
    if (!match) return null;

    return this.parseCoordinatePair(match[1], match[2]);
  }

  private parseCoordinatePair(
    latitudeRaw: string,
    longitudeRaw: string,
  ): {
    latitude: number;
    longitude: number;
  } | null {
    const latitude = Number(this.normalizeCoordinateToken(latitudeRaw));
    const longitude = Number(this.normalizeCoordinateToken(longitudeRaw));
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) return null;

    return { latitude, longitude };
  }

  private normalizeCoordinateToken(token: string): string {
    return token
      .trim()
      .replace(/\s+/g, '')
      .replace(/\+\-/g, '-')
      .replace(/\-\+/g, '-')
      .replace(/^\++/, '+');
  }

  private extractNameFromPath(pathname: string): string | null {
    const placeMatch = pathname.match(/\/place\/([^/]+)/i);
    if (!placeMatch?.[1]) return null;
    return placeMatch[1].replace(/\+/g, ' ').trim() || null;
  }

  private getFirstAddressToken(address: string): string | null {
    const first = address.split(',')[0]?.trim();
    return first || null;
  }

  private async reverseGeocode(
    latitude: number,
    longitude: number,
  ): Promise<GeocodeResult | null> {
    const params = new URLSearchParams({
      format: 'jsonv2',
      lat: String(latitude),
      lon: String(longitude),
    });
    const response = await this.fetchNominatim(
      `https://nominatim.openstreetmap.org/reverse?${params.toString()}`,
    );
    if (!response || !response.display_name) return null;
    return response;
  }

  private async searchAddress(query: string): Promise<GeocodeResult | null> {
    const params = new URLSearchParams({
      q: query,
      format: 'json',
      limit: '1',
      addressdetails: '1',
    });
    const response = await this.fetchNominatim(
      `https://nominatim.openstreetmap.org/search?${params.toString()}`,
    );
    if (!Array.isArray(response) || response.length === 0) return null;
    return response[0] as GeocodeResult;
  }

  private async fetchNominatim(url: string): Promise<GeocodeResult | null> {
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Pulse API',
        },
      });
      if (!response.ok) return null;
      return response.json();
    } catch (error) {
      this.logger.warn(`Nominatim request failed: ${url}`, error);
      return null;
    }
  }
}
