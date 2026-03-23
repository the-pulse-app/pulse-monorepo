import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsUrl } from 'class-validator';

export class ResolveMapUrlRequestDto {
  @ApiProperty({
    description: 'Google Maps URL to resolve',
    example: 'https://maps.app.goo.gl/qQuP1WExxZNM8e5Z7',
  })
  @IsUrl({}, { message: 'Tenés que enviar una URL válida' })
  @IsNotEmpty({ message: 'La URL es obligatoria' })
  url: string;
}

export class ResolveMapUrlResponseDto {
  @ApiProperty({
    description: 'Resolved place name',
    example: 'Obelisco',
    nullable: true,
  })
  name: string | null;

  @ApiProperty({
    description: 'Resolved address',
    example: 'Av. 9 de Julio, CABA, Argentina',
  })
  address: string;

  @ApiProperty({
    description: 'Latitude',
    example: -34.603734,
  })
  latitude: number;

  @ApiProperty({
    description: 'Longitude',
    example: -58.38157,
  })
  longitude: number;

  @ApiProperty({
    description: 'Resolved final URL after redirects',
    example:
      'https://www.google.com/maps/place/Obelisco/@-34.603734,-58.38157,17z',
  })
  resolvedUrl: string;
}
