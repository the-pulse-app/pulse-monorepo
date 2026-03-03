export enum PaymentMethod {
  MERCADOPAGO = 'mercadopago',
  BANK_TRANSFER = 'bank_transfer',
  STRIPE = 'stripe',
}

export type PaymentMethodName = `${PaymentMethod}`;
