import { Injectable, Logger } from '@nestjs/common';

import type {
  SendHtmlEmailInput,
  SendTemplateEmailInput,
} from '@/email/application/types/email.types';
import { EmailGatewayInterface } from '@/email/domain/interfaces/email-gateway.interface';
import { EmailServiceInterface } from '@/email/domain/interfaces/email-service.interface';
import {
  getEmailTemplatePreviewDefinition,
  getEmailTemplatePreviewScenario,
} from '@/infrastructure/email/email-template-preview.data';
import { renderEmailTemplate } from '@/infrastructure/email/email-template-renderer';
import { getEmailTemplateSource } from '@/infrastructure/email/email-template-sources.generated';

@Injectable()
export class EmailService implements EmailServiceInterface {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly emailGateway: EmailGatewayInterface) {}

  async sendTemplate(
    templateId: string,
    input: SendTemplateEmailInput,
  ): Promise<void> {
    try {
      const definition = getEmailTemplatePreviewDefinition(templateId);

      if (!definition) {
        throw new Error(
          `No encontramos la plantilla de email "${templateId}".`,
        );
      }

      if (input.scenarioId) {
        const scenario = getEmailTemplatePreviewScenario(
          templateId,
          input.scenarioId,
        );

        if (!scenario) {
          throw new Error(
            `No encontramos el escenario "${input.scenarioId}" para la plantilla "${templateId}".`,
          );
        }
      }

      const rawTemplate = getEmailTemplateSource(templateId);

      if (!rawTemplate) {
        throw new Error(
          `No encontramos el contenido fuente de la plantilla "${templateId}".`,
        );
      }

      const html = renderEmailTemplate(rawTemplate, input.data);

      await this.sendHtml({
        to: input.to,
        subject: input.subject,
        html,
        metadata: {
          templateId,
          scenarioId: input.scenarioId ?? null,
          ...(input.metadata ?? {}),
        },
      });
    } catch (error) {
      this.logger.error(
        JSON.stringify({
          event: 'email_template_send_failed',
          templateId,
          to: input.to,
          subject: input.subject,
          metadata: {
            scenarioId: input.scenarioId ?? null,
            ...(input.metadata ?? {}),
          },
          error: resolveErrorMessage(error),
        }),
      );
    }
  }

  async sendHtml(input: SendHtmlEmailInput): Promise<void> {
    try {
      await this.emailGateway.sendHtml(input);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error desconocido';

      this.logger.error(
        JSON.stringify({
          event: 'email_send_failed',
          to: input.to,
          subject: input.subject,
          metadata: input.metadata ?? {},
          error: message,
        }),
      );
    }
  }
}

function resolveErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}
