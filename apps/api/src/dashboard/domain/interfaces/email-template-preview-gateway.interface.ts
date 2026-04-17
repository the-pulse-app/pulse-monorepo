import type {
  EmailTemplatePreviewDefinitionSummary,
  EmailTemplatePreviewResult,
} from '@/dashboard/application/types/email-template-preview.types';

export abstract class EmailTemplatePreviewGatewayInterface {
  abstract listTemplates(): Promise<EmailTemplatePreviewDefinitionSummary[]>;

  abstract renderTemplate(
    templateId: string,
    scenarioId?: string,
  ): Promise<EmailTemplatePreviewResult>;
}
