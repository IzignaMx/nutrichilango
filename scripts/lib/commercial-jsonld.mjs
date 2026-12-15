import { load } from 'cheerio';
export function extractCandidates(html) {
  const $=load(html);
  const products=[];
  function visit(node) {
    if(Array.isArray(node)) { node.forEach(visit); return; }
    if(!node || typeof node!=='object') return;
    if([node['@type']].flat().includes('Product')) products.push(node);
    if(node['@graph']) visit(node['@graph']);
    if(node.mainEntity) visit(node.mainEntity);
  }
  $('script[type="application/ld+json"]').each((_,el)=>{
    try { visit(JSON.parse($(el).text())); } catch { /* malformed evidence is not accepted */ }
  });
  return products.flatMap(product=>[product.offers].flat().filter(Boolean)
    .filter(offer=>[offer['@type']].flat().includes('Offer'))
    .map(offer=>({name:product.name??null,sku:product.sku??null,gtin:product.gtin??product.gtin13??product.gtin14??null,
      productUrl:product.url??null,offerUrl:offer.url??null,price:offer.price??null,currency:offer.priceCurrency??null,
      availability:offer.availability??null,seller:offer.seller?.name??null,priceValidUntil:offer.priceValidUntil??null,
      size:product.size??null,weight:product.weight??null})));
}
