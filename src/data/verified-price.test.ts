import { describe, expect, it } from 'vitest';
import { isVerifiedComparison, isVerifiedPrice } from './verified-price';
import type { Product, ProductVariant } from './types';

const now = Date.parse('2026-12-14T12:00:00Z');
const observedAt = '2026-12-10T12:00:00Z';
const url = 'https://example.test/product/123';
const variant: ProductVariant = {
  name: 'Fixture', brand: 'Fixture', price: 40, unit: '1 L', pricePerUnit: 40,
  url, lastUpdated: observedAt,
  priceEvidence: { observedAt, observedUnit: '1 L', price: 40, currency: 'MXN',
    productUrl: url, sku: '123', merchant: 'Fixture', channel: 'online' }
};
const product: Product = {
  id: 'fixture', category: 'dairy', traditional: variant, plantBased: variant,
  priceDifferencePercent: 0, availability: { traditional: true, plantBased: true },
  comparisonType: 'commercial-vs-commercial'
};
describe('verified price eligibility', () => {
  it('accepts a current matching observation', () => expect(isVerifiedPrice(variant, now)).toBe(true));
  it('rejects historical prices without evidence', () => expect(isVerifiedPrice({...variant, priceEvidence: undefined}, now)).toBe(false));
  it('rejects old and future observations', () => {
    expect(isVerifiedPrice(variant, now + 15 * 86400000)).toBe(false);
    expect(isVerifiedPrice(variant, now - 5 * 86400000)).toBe(false);
  });
  it('rejects mismatched amount, URL and normalized price', () => {
    expect(isVerifiedPrice({...variant, price: 39}, now)).toBe(false);
    expect(isVerifiedPrice({...variant, url: 'https://example.test/other'}, now)).toBe(false);
    expect(isVerifiedPrice({...variant, pricePerUnit: 1}, now)).toBe(false);
  });
  it('rejects unavailable products and different bases', () => {
    expect(isVerifiedComparison(product, now)).toBe(true);
    expect(isVerifiedComparison({...product, availability: {traditional: true, plantBased: false}}, now)).toBe(false);
    const mass: ProductVariant = {...variant, unit: '1 kg', priceEvidence: {...variant.priceEvidence!, observedUnit: '1 kg'}};
    expect(isVerifiedComparison({...product, plantBased: mass}, now)).toBe(false);
  });
});
