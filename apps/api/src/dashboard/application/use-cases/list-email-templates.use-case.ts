import { Injectable } from '@nestjs/common';

import { EmailTemplatePreviewGatewayInterface } from '@/dashboard/domain/interfaces/email-template-preview-gateway.interface';
import type { EmailTemplatePreviewDefinitionSummary } from '@/dashboard/application/types/email-template-preview.types';

@Injectable()
export class ListEmailTemplatesUseCase {
  constructor(
    private readonly emailTemplatePreviewGateway: EmailTemplatePreviewGatewayInterface,
  ) {}

  async execute(): Promise<EmailTemplatePreviewDefinitionSummary[]> {
    return this.emailTemplatePreviewGateway.listTemplates();
  }
}
