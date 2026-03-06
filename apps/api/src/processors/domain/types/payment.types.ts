import { PaymentMethod } from './payment-method.type';

export type PaymentPayload = Record<string, unknown>;

export interface PaymentItemPayload {
  id: string;
  title: string;
  quantity: number;
  unitPrice: number;
  currency: string;
}

export interface OrderPaymentPayload extends PaymentPayload {
  userId: string;
  activityId: string;
  organizationId?: string;
  activityOwnerId?: string | null;
  subtotal: number;
  service: number;
  total: number;
  items: PaymentItemPayload[];
  ambassadorId?: string;
  externalReference?: string;
  currency?: string;
  notificationUrl?: string;
  backUrl?: string;
  // backUrls?: {
  //   success: string;
  //   pending?: string;
  //   failure?: string;
  // };
}

export interface PaymentResult {
  provider: PaymentMethod;
  checkoutUrl: string;
  /**
   * Optional raw response returned by the payment processor. Consumers can
   * cast this to the concrete SDK shape when needed.
   */
  raw?: unknown;
}
