export enum PaymentMethod {
  MERCADOPAGO = 'mercadopago',
  STRIPE = 'stripe',
}

export type PaymentMethodName = `${PaymentMethod}`;
