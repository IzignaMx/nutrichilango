import { JSDOM } from 'jsdom';
export function extractCandidates(html) {
  const fragment = JSDOM.fragment(html);
  const products=[];
  function visit(node) {
    if(Array.isArray(node)) { node.forEach(visit); return; }
    if(!node || typeof node!=='object') return;
    if([node['@type']].flat().includes('Product')) products.push(node);
    if(node['@graph']) visit(node['@graph']);
    if(node.mainEntity) visit(node.mainEntity);
  }
  for (const script of fragment.querySelectorAll('script[type="application/ld+json"]')) {
    try { visit(JSON.parse(script.textContent)); } catch { /* Se ignoran bloques malformados. */ }
  }
  return products.flatMap(product=>[product.offers].flat().filter(Boolean)
    .filter(offer=>[offer['@type']].flat().includes('Offer'))
    .map(offer=>({name:product.name??null,sku:product.sku??null,gtin:product.gtin??product.gtin13??product.gtin14??null,
      productUrl:product.url??null,offerUrl:offer.url??null,price:offer.price??null,currency:offer.priceCurrency??null,
      availability:offer.availability??null,seller:offer.seller?.name??null,priceValidUntil:offer.priceValidUntil??null,
      size:product.size??null,weight:product.weight??null})));
}
