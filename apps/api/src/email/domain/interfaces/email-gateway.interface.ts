import type { SendHtmlEmailInput } from '@/email/application/types/email.types';

export abstract class EmailGatewayInterface {
  abstract sendHtml(input: SendHtmlEmailInput): Promise<void>;
}
