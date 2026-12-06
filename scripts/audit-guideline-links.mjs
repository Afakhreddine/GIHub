import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import overlays from '../src/data/guidelineLinkOverlays.js';
import { applyGuidelineOverlays, classifyGuidelineUrl, guidelineItemKey } from '../src/guidelineLinkQuality.js';

export function auditGuidelineSnapshot(snapshot, corrections=overlays, observations=null) {
  if (!Array.isArray(snapshot?.data) || snapshot.total !== snapshot.data.length) throw new Error('Snapshot total does not match data length; refusing partial audit');
  const observed404=observations && new Set((observations.checks || []).filter(check=>check.status===404).map(check=>new URL(check.url).href.replace(/\/+$/,'')));
  const classify=(url,evidence)=>{
    const status=classifyGuidelineUrl(url,evidence);
    if (observed404 && url && status!=='generic-index' && status!=='unavailable') {
      return observed404.has(new URL(url).href.replace(/\/+$/,'')) ? 'known-dead' : status==='known-dead' ? 'item-unverified' : status;
    }
    return status;
  };
  const updated=applyGuidelineOverlays(snapshot.data,corrections);
  const counts={old:{},new:{}};
  const rows=snapshot.data.map((item,index)=>{
    const next=updated[index];
    const old=classify(item.url,item.sourceVerification && {...item.sourceVerification,title:item.title});
    const current=classify(next.url,next.sourceVerification && {...next.sourceVerification,title:next.title});
    counts.old[old]=(counts.old[old] || 0)+1;
    counts.new[current]=(counts.new[current] || 0)+1;
    return {key:guidelineItemKey(item),org:item.org,title:item.title,oldUrl:item.url || null,newUrl:next.url || null,old,new:current};
  });
  const failing=new Set(['generic-index','known-dead','unavailable']);
  return {total:rows.length,corrected:rows.filter(row=>row.oldUrl!==row.newUrl).length,
    linkFailures:rows.filter(row=>failing.has(row.new)).length,
    unverified:rows.filter(row=>row.new==='item-unverified').length,
    distinctKnownDeadUrls:new Set(rows.filter(row=>row.old==='known-dead').map(row=>new URL(row.oldUrl).href.replace(/\/+$/,''))).size,
    unresolved:rows.filter(row=>row.new!=='verified-item').length,counts,rows};
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  if (process.argv.length<3 || process.argv.length>4) { console.error('Usage: node scripts/audit-guideline-links.mjs <live-api-snapshot.json> [observed-probes.json]'); process.exitCode=2; }
  else { try { console.log(JSON.stringify(auditGuidelineSnapshot(JSON.parse(readFileSync(process.argv[2],'utf8')),overlays,process.argv[3] ? JSON.parse(readFileSync(process.argv[3],'utf8')) : null),null,2)); }
    catch (error) { console.error(error.message); process.exitCode=1; } }
}
