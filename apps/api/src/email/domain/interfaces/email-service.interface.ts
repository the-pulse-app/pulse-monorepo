import type {
  SendHtmlEmailInput,
  SendTemplateEmailInput,
} from '@/email/application/types/email.types';

export abstract class EmailServiceInterface {
  abstract sendTemplate(
    templateId: string,
    input: SendTemplateEmailInput,
  ): Promise<void>;

  abstract sendHtml(input: SendHtmlEmailInput): Promise<void>;
}
