export function parseMarketplaceFeeRate(
  raw: string | undefined,
  fallback: number = 0.15,
): number {
  const trimmed = raw?.trim();
  if (!trimmed) return clamp01(fallback);

  const normalized = trimmed.endsWith('%')
    ? trimmed.slice(0, -1).trim()
    : trimmed;
  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed)) return clamp01(fallback);

  const rate = parsed > 1 ? parsed / 100 : parsed;
  return clamp01(rate);
}

export function roundMoney(amount: number): number {
  // MercadoPago expects money values; keep precision to 2 decimals.
  return Math.round(amount * 100) / 100;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

