import { Injectable, NotFoundException } from '@nestjs/common';

import {
  emailTemplatePreviewDefinitions,
  getEmailTemplatePreviewDefinition,
  getEmailTemplatePreviewScenario,
} from '@/infrastructure/email/email-template-preview.data';
import { renderEmailTemplate } from '@/infrastructure/email/email-template-renderer';
import { getEmailTemplateSource } from '@/infrastructure/email/email-template-sources.generated';
import { EmailTemplatePreviewGatewayInterface } from '@/dashboard/domain/interfaces/email-template-preview-gateway.interface';
import type {
  EmailTemplatePreviewDefinitionSummary,
  EmailTemplatePreviewResult,
} from '@/dashboard/application/types/email-template-preview.types';

@Injectable()
export class EmailTemplatePreviewService
  implements EmailTemplatePreviewGatewayInterface
{
  async listTemplates(): Promise<EmailTemplatePreviewDefinitionSummary[]> {
    return emailTemplatePreviewDefinitions.map((definition) => ({
      id: definition.id,
      title: definition.title,
      description: definition.description,
      defaultScenarioId: definition.scenarios[0]?.id ?? '',
      scenarios: definition.scenarios.map((scenario) => ({
        id: scenario.id,
        label: scenario.label,
        description: scenario.description,
      })),
    }));
  }

  async renderTemplate(
    templateId: string,
    scenarioId?: string,
  ): Promise<EmailTemplatePreviewResult> {
    const definition = getEmailTemplatePreviewDefinition(templateId);

    if (!definition) {
      throw new NotFoundException('No encontramos esa plantilla de email.');
    }

    const scenario = getEmailTemplatePreviewScenario(templateId, scenarioId);

    if (!scenario) {
      throw new NotFoundException(
        'No encontramos ese escenario para la plantilla elegida.',
      );
    }

    const rawTemplate = getEmailTemplateSource(definition.id);

    if (!rawTemplate) {
      throw new NotFoundException(
        'No encontramos el contenido fuente de esa plantilla.',
      );
    }

    const html = renderEmailTemplate(rawTemplate, scenario.data);

    return {
      templateId: definition.id,
      title: definition.title,
      description: definition.description,
      scenarioId: scenario.id,
      scenarioLabel: scenario.label,
      html,
    };
  }
}
