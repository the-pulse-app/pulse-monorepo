import { Injectable } from '@nestjs/common';

import { EmailTemplatePreviewGatewayInterface } from '@/dashboard/domain/interfaces/email-template-preview-gateway.interface';
import type { EmailTemplatePreviewResult } from '@/dashboard/application/types/email-template-preview.types';

@Injectable()
export class GetEmailTemplatePreviewUseCase {
  constructor(
    private readonly emailTemplatePreviewGateway: EmailTemplatePreviewGatewayInterface,
  ) {}

  async execute(params: {
    templateId: string;
    scenarioId?: string;
  }): Promise<EmailTemplatePreviewResult> {
    return this.emailTemplatePreviewGateway.renderTemplate(
      params.templateId,
      params.scenarioId,
    );
  }
}
