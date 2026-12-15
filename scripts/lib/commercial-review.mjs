// Pure review gate. Adapters supply independently observed evidence, never catalog defaults.
export function reviewOffer(offer, observation, now = Date.now()) {
  if (!observation || observation.status !== 'ok') return { status: 'unverified', reason: observation?.status ?? 'missing' };
  const { observedAt, url, presentation, source, priceMXN, availability, currency, evidenceRef } = observation;
  const time = Date.parse(observedAt);
  if (!Number.isFinite(time) || time > now || now - time > 14 * 86400000 ||
      new Date(time).toISOString() !== observedAt) return { status: 'unverified', reason: 'date' };
  if (url !== offer.url || presentation !== offer.presentation || source !== offer.source ||
      observation.offerId !== offer.id || currency !== 'MXN' || typeof evidenceRef !== 'string' || !evidenceRef.trim())
    return { status: 'unverified', reason: 'identity' };
  if (!Number.isFinite(priceMXN) || priceMXN <= 0 || !['listed', 'unavailable', 'unknown'].includes(availability))
    return { status: 'unverified', reason: 'price-or-availability' };
  if (offer.preparation === 'powder' && (observation.yieldSource !== offer.yieldSource || observation.quantity !== offer.quantity))
    return { status: 'unverified', reason: 'yield' };
  if (observation.quantity !== offer.quantity || observation.basis !== offer.basis)
    return { status: 'unverified', reason: 'unit' };
  return { status: availability === 'listed' ? 'eligible' : 'unavailable', observation };
}

export function reviewCatalog(offers, observations, now = Date.now()) {
  const byId = new Map();
  for (const observation of observations) {
    if (byId.has(observation.offerId)) throw new Error('Duplicate observation: ' + observation.offerId);
    byId.set(observation.offerId, observation);
  }
  const ids = new Set(offers.map(offer => offer.id));
  if (ids.size !== offers.length) throw new Error('Duplicate offer ID');
  for (const id of byId.keys()) if (!ids.has(id)) throw new Error('Unknown offer: ' + id);
  const records = offers.map(offer => ({ id: offer.id, ...reviewOffer(offer, byId.get(offer.id), now) }));
  const counts = { eligible: 0, unavailable: 0, unverified: 0 };
  for (const record of records) counts[record.status]++;
  return { total: records.length, counts, records };
}
