import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchEvidence } from './commercial-fetch.mjs';
import { extractCandidates } from './commercial-jsonld.mjs';
import './commercial-review.node.mjs';
const url='https://soyamigo.com/products/test';
test('rejects unsupported host without network',async()=>{
  assert.equal((await fetchEvidence('https://example.test/a',{fetcher:()=>{throw Error('unexpected')}})).status,'unsupported-source');
});
test('does not retry access limits',async()=>{
  let calls=0;
  const result=await fetchEvidence(url,{fetcher:async()=>{calls++;return new Response(null,{status:429})}});
  assert.equal(result.status,'access-limited');assert.equal(calls,1);
});
test('retrieves structured candidates without approving prices',async()=>{
  const html='<script type="application/ld+json">'+JSON.stringify({'@type':'Product',name:'Fixture',sku:'123',offers:{'@type':'Offer',price:35,priceCurrency:'MXN'}})+'</script>';
  const result=await fetchEvidence(url,{fetcher:async()=>new Response(html,{headers:{'content-type':'text/html'}})});
  assert.equal(result.status,'retrieved');assert.match(result.sha256,/^[a-f0-9]{64}$/);
  assert.equal(extractCandidates(result.html)[0].sku,'123');
});
test('retries server failure once',async()=>{
  let calls=0;
  const result=await fetchEvidence(url,{wait:async()=>{},fetcher:async()=>{calls++;return new Response(null,{status:503})}});
  assert.equal(result.status,'http-error');assert.equal(calls,2);
});
