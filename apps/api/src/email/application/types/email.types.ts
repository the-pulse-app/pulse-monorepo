export type EmailMetadata = Record<string, unknown>;

export type SendTemplateEmailInput = {
  to: string;
  subject: string;
  data: Record<string, unknown>;
  scenarioId?: string;
  metadata?: EmailMetadata;
};

export type SendHtmlEmailInput = {
  to: string;
  subject: string;
  html: string;
  metadata?: EmailMetadata;
};
