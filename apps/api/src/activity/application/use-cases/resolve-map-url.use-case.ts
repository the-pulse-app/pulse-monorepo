import { BadRequestException, Injectable } from '@nestjs/common';
import { MapUrlResolverInterface } from '@/activity/domain/interfaces/map-url-resolver.interface';

@Injectable()
export class ResolveMapUrlUseCase {
  constructor(private readonly mapUrlResolver: MapUrlResolverInterface) {}

  async execute(url: string) {
    const normalizedUrl = url?.trim();
    if (!normalizedUrl) {
      throw new BadRequestException('La URL del mapa es obligatoria');
    }

    return this.mapUrlResolver.resolve(normalizedUrl);
  }
}
