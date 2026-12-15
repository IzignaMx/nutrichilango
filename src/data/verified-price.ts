import type { Product, ProductVariant } from './types';
import { parsePackage, toUnitPrice } from './price-normalization.mjs';

// Conservative provisional policy: two weekly review cycles.
export const MAX_PRICE_AGE_DAYS = 14;

export function isVerifiedPrice(variant: ProductVariant, now = Date.now()): boolean {
  const evidence = variant.priceEvidence;
  if (!evidence || variant.recipe || !variant.lastUpdated || !variant.url) return false;
  if (evidence.observedAt !== variant.lastUpdated || evidence.productUrl !== variant.url ||
      evidence.observedUnit !== variant.unit || evidence.currency !== 'MXN' ||
      evidence.price !== variant.price || !evidence.sku.trim() ||
      !evidence.merchant.trim() || !evidence.channel.trim()) return false;
  try {
    if (new URL(evidence.productUrl).protocol !== 'https:') return false;
  } catch { return false; }
  const timestamp = Date.parse(evidence.observedAt);
  const age = now - timestamp;
  const normalized = toUnitPrice(variant.price, variant.unit);
  return Number.isFinite(age) && age >= 0 && age <= MAX_PRICE_AGE_DAYS * 86400000 &&
    normalized !== null && normalized > 0 && normalized === variant.pricePerUnit;
}

export function isVerifiedComparison(product: Product, now = Date.now()): boolean {
  const basis = parsePackage(product.traditional.unit)?.basis;
  return product.availability.traditional === true && product.availability.plantBased === true &&
    !!basis && basis === parsePackage(product.plantBased.unit)?.basis &&
    isVerifiedPrice(product.traditional, now) && isVerifiedPrice(product.plantBased, now);
}
