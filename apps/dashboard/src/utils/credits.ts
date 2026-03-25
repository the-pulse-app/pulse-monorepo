export const CREDIT_VALUE_IN_PESOS = 1000;

export type CreditRoundingMode = 'floor' | 'ceil' | 'round' | 'display';

export function creditsToPesos(credits: number): number {
  return Math.max(credits, 0) * CREDIT_VALUE_IN_PESOS;
}

export function pesosToCredits(
  pesos: number,
  rounding: CreditRoundingMode = 'floor',
): number {
  const normalizedPesos = Math.max(pesos, 0);
  const rawCredits = normalizedPesos / CREDIT_VALUE_IN_PESOS;

  switch (rounding) {
    case 'ceil':
      return Math.ceil(rawCredits);
    case 'round':
      return Math.round(rawCredits);
    case 'display':
      return Number(rawCredits.toFixed(2));
    case 'floor':
    default:
      return Math.floor(rawCredits);
  }
}

export function formatCreditPesoValue(credits: number): string {
  return `$${creditsToPesos(credits).toLocaleString('es-AR')}`;
}
