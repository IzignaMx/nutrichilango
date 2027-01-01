import fs from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
import { fetchEvidence } from './lib/commercial-fetch.mjs';
import { extractCandidates } from './lib/commercial-jsonld.mjs';
const args=process.argv.slice(2);
const limit=Number(args[0]??5);
if(args.length>2 || !Number.isInteger(limit)||limit<1||limit>100) throw new Error('Usage: node scripts/collect-commercial-batch.mjs [limit 1-100] [output directory]');
const dir=path.resolve(args[1]??'.commercial-evidence');
await fs.mkdir(dir,{recursive:true});
const source=await fs.readFile(new URL('../src/data/prices/economicOffers.ts',import.meta.url),'utf8');
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {economicOffers}=await import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const blocked=new Set();
const results=[];
let requests=0;
for(const offer of economicOffers){
  if(!/^[a-z0-9-]+$/.test(offer.id)) throw new Error('Invalid offer ID');
  const file=path.join(dir,offer.id+'.json');
  let cached;
  try {cached=JSON.parse(await fs.readFile(file,'utf8'));} catch { /* cache miss */ }
  const age=Date.now()-Date.parse(cached?.attemptedAt);
  if(cached?.offerId===offer.id && cached?.sourceUrl===offer.url && age>=0 && age<86400000){
    results.push({...cached,cacheHit:true});continue;
  }
  const host=new URL(offer.url).hostname;
  if(requests>=limit || blocked.has(host)) continue;
  if(requests>0) await wait(2000);
  requests++;
  const attemptedAt=new Date().toISOString();
  const {html,...result}=await fetchEvidence(offer.url);
  if(result.status==='access-limited') blocked.add(host);
  const record={offerId:offer.id,sourceUrl:offer.url,attemptedAt,...result,reviewStatus:'manual-review-required',candidates:html?extractCandidates(html):[]};
  if(html) await fs.writeFile(path.join(dir,result.sha256+'.html'),html);
  await fs.writeFile(file+'.tmp',JSON.stringify(record,null,2));
  await fs.rename(file+'.tmp',file);
  results.push(record);
}
console.log(JSON.stringify({total:economicOffers.length,requests,covered:results.length,records:results},null,2));
