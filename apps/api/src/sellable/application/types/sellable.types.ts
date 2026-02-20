import { Sellable } from '@prisma/client';

export interface FindSellableResponse {
  sellable: Sellable | null;
  hasOrderItems?: boolean;
}

export interface FindSellablesResponse {
  sellables: Sellable[];
}

export interface CreateSellableResponse {
  sellable: Sellable;
}

export interface UpdateSellableResponse {
  sellable: Sellable;
}

export interface DeleteSellableResponse {
  success: boolean;
}
