import { createHash } from 'node:crypto';
const hosts = new Set(['www.walmart.com.mx','www.veganlabel.mx','soyamigo.com','greenparadise.com.mx','mrtofu.com','abastovegano.com']);
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
export async function fetchEvidence(url, { fetcher = fetch, wait = sleep, timeout = 12000, maxBytes = 2000000 } = {}) {
  const target = new URL(url);
  if (target.protocol !== 'https:' || target.username || target.password || target.port || !hosts.has(target.hostname))
    return { status:'unsupported-source' };
  for (let attempt=0; attempt<2; attempt++) {
    try {
      const response = await fetcher(target.href,{redirect:'manual',signal:AbortSignal.timeout(timeout),headers:{Accept:'text/html','User-Agent':'NutriChilangoEvidenceReview/1.0'}});
      if ([429,403].includes(response.status)) { await response.body?.cancel(); return {status:'access-limited',httpStatus:response.status}; }
      if (response.status >= 500 && attempt === 0) { await response.body?.cancel(); await wait(1500); continue; }
      if (!response.ok) { await response.body?.cancel(); return {status:'http-error',httpStatus:response.status}; }
      if (!response.headers.get('content-type')?.includes('text/html')) { await response.body?.cancel(); return {status:'unsupported-content'}; }
      const chunks=[]; let size=0;
      for await (const chunk of response.body) {
        size+=chunk.length;
        if(size>maxBytes) return {status:'too-large'};
        chunks.push(chunk);
      }
      const bytes=Buffer.concat(chunks);
      return {status:'retrieved',url:target.href,retrievedAt:new Date().toISOString(),sha256:createHash('sha256').update(bytes).digest('hex'),html:bytes.toString('utf8')};
    } catch {
      if(attempt===0) { await wait(1500); continue; }
      return {status:'network-error'};
    }
  }
  return {status:'network-error'};
}
