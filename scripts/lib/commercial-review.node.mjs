import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewOffer, reviewCatalog } from './commercial-review.mjs';
const now = Date.parse('2026-12-14T12:00:00Z');
const offer = { id:'a', url:'https://example.test/a', presentation:'1 L', source:'Fixture', quantity:1, basis:'L', preparation:'ready' };
const obs = { offerId:'a', status:'ok', observedAt:'2026-12-13T12:00:00.000Z', url:offer.url, presentation:'1 L', source:'Fixture', quantity:1, basis:'L', priceMXN:35, currency:'MXN', availability:'listed', evidenceRef:'fixture' };
test('matching observation eligible', () => assert.equal(reviewOffer(offer,obs,now).status,'eligible'));
test('missing or failed observation never eligible', () => {
  assert.equal(reviewOffer(offer,undefined,now).status,'unverified');
  assert.equal(reviewOffer(offer,{status:'timeout'},now).status,'unverified');
});
test('reject stale, future, wrong identity and wrong units', () => {
  for (const patch of [{observedAt:'2026-11-01T00:00:00.000Z'},{observedAt:'2026-12-15T00:00:00.000Z'},{presentation:'2 L'},{quantity:2},{currency:'USD'},{evidenceRef:''},{priceMXN:0}])
    assert.equal(reviewOffer(offer,{...obs,...patch},now).status,'unverified');
});
test('unavailable is not eligible', () => assert.equal(reviewOffer(offer,{...obs,availability:'unavailable'},now).status,'unavailable'));
test('catalog counts and duplicate rejection', () => {
  assert.deepEqual(reviewCatalog([offer,{...offer,id:'b'}],[obs],now).counts,{eligible:1,unavailable:0,unverified:1});
  assert.throws(()=>reviewCatalog([offer],[obs,obs],now));
});
