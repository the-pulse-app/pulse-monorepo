import { ApiProperty } from '@nestjs/swagger';

export class EmailTemplatePreviewScenarioResponseDto {
  @ApiProperty({
    description: 'Stable scenario identifier',
    example: 'credits',
  })
  id: string;

  @ApiProperty({
    description: 'Scenario label shown in admin',
    example: 'Invitada con créditos',
  })
  label: string;

  @ApiProperty({
    description: 'Short scenario description for admin preview selection',
    example:
      'Incluye el bloque de créditos cuando la persona fue invitada con saldo corporativo.',
  })
  description: string;
}

export class EmailTemplateSummaryResponseDto {
  @ApiProperty({
    description: 'Stable template identifier',
    example: 'onboarding-customer',
  })
  id: string;

  @ApiProperty({
    description: 'Template title',
    example: 'Tu aventura empieza acá — Pulse',
  })
  title: string;

  @ApiProperty({
    description: 'Short description used by admin preview UI',
    example:
      'Bienvenida para clientes finales una vez que ya tienen acceso a Pulse.',
  })
  description: string;

  @ApiProperty({
    description: 'Default scenario id for initial preview load',
    example: 'default',
  })
  defaultScenarioId: string;

  @ApiProperty({
    type: () => [EmailTemplatePreviewScenarioResponseDto],
  })
  scenarios: EmailTemplatePreviewScenarioResponseDto[];
}

export class EmailTemplateListResponseDto {
  @ApiProperty({
    type: () => [EmailTemplateSummaryResponseDto],
  })
  templates: EmailTemplateSummaryResponseDto[];
}

export class EmailTemplatePreviewResponseDto {
  @ApiProperty({
    description: 'Template identifier',
    example: 'purchase-confirmation',
  })
  templateId: string;

  @ApiProperty({
    description: 'Template title',
    example: 'Compra Confirmada — Pulse',
  })
  title: string;

  @ApiProperty({
    description: 'Short description for admin UI',
    example:
      'Confirmación de compra para participantes después de reservar una actividad.',
  })
  description: string;

  @ApiProperty({
    description: 'Selected scenario identifier',
    example: 'default',
  })
  scenarioId: string;

  @ApiProperty({
    description: 'Selected scenario label',
    example: 'Compra confirmada',
  })
  scenarioLabel: string;

  @ApiProperty({
    description: 'Rendered HTML preview',
    example: '<!doctype html><html lang="es">...</html>',
  })
  html: string;
}
