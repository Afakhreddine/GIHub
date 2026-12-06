import { KNOWN_BROKEN_GUIDELINE_URLS } from './data/knownBrokenGuidelineUrls.js';

const indexes = new Set(['gi.org/guidelines','gastro.org/clinical-guidance','asge.org/home/resources/publications/guidelines','aasld.org/practice-guidelines']);
function parsedUrl(raw) {
  try { const u=new URL(String(raw || '').trim()); return ['http:','https:'].includes(u.protocol) ? u : null; } catch { return null; }
}
function urlKey(raw) {
  const u=parsedUrl(raw);
  return u ? `${u.hostname.toLowerCase().replace(/^www\./,'')}${u.pathname.replace(/\/+$/,'').toLowerCase()}` : '';
}
function titleKey(raw) { return String(raw || '').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' '); }
export function guidelineItemKey(item) {
  return `${String(item?.org || '').trim().toUpperCase()}|${String(item?.year || '').trim()}|${titleKey(item?.title)}`;
}
const brokenKeys=new Set([...KNOWN_BROKEN_GUIDELINE_URLS].map(urlKey));
export function classifyGuidelineUrl(url, evidence) {
  const parsed=parsedUrl(url);
  if (!parsed) return 'unavailable';
  const key=urlKey(url);
  if (indexes.has(key) || ['guidelinecentral.com','www.guidelinecentral.com'].includes(parsed.hostname.toLowerCase()) && !parsed.pathname.replace(/\/+$/,'') || /\/pages\/default\.aspx$/i.test(parsed.pathname) || /^journals\.lww\.com\/[^/]+$/.test(key)) return 'generic-index';
  if (brokenKeys.has(key)) return 'known-dead';
  return evidence && validGuidelineEvidence({...evidence,url}) ? 'verified-item' : 'item-unverified';
}
export function validGuidelineEvidence(item) {
  const u=parsedUrl(item?.url), evidence=parsedUrl(item?.evidenceUrl);
  if (!u || !evidence || !item?.title || titleKey(item.title)!==titleKey(item.verifiedTitle) || !/^\d{4}-\d{2}-\d{2}$/.test(item.verifiedAt || '')) return false;
  if (classifyGuidelineUrl(item.url)!=='item-unverified') return false;
  const pmid=u.hostname==='pubmed.ncbi.nlm.nih.gov' && u.pathname.match(/^\/(\d+)\/?$/)?.[1];
  if (pmid && (pmid!==String(item.verifiedPmid) || evidence.hostname!=='pubmed.ncbi.nlm.nih.gov' || evidence.pathname.match(/^\/(\d+)\/?$/)?.[1]!==pmid)) return false;
  if (!pmid && item.verifiedPmid) return false;
  return evidence.href===u.href && (!item.pmid || String(item.pmid)===String(item.verifiedPmid));
}
// Only PubMed records can be checked automatically. Other item pages must be
// reviewed separately, never promoted based on a URL or submitter assertion.
export async function verifyGuidelineSource(item, fetcher=fetch) {
  if (!validGuidelineEvidence(item)) return false;
  const url=parsedUrl(item.url);
  const pmid=url.hostname==='pubmed.ncbi.nlm.nih.gov' && url.pathname.match(/^\/(\d+)\/?$/)?.[1];
  if (!pmid) return false;
  try {
    const response=await fetcher(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${pmid}&retmode=json`,{signal:AbortSignal.timeout(8000)});
    if (!response.ok) return false;
    const record=(await response.json())?.result?.[pmid];
    const normalize=value=>String(value || '').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    return normalize(record?.title)===normalize(item.title) &&
      String(record?.pubdate || '').match(/^\d{4}/)?.[0]===String(item.year);
  } catch { return false; }
}
export function applyGuidelineOverlays(items, overlays={}) {
  return (items || []).map(item=>{
    const correction=overlays[guidelineItemKey(item)];
    const allowedUrls=Array.isArray(correction?.originalUrls) ? correction.originalUrls : [correction?.originalUrl];
    if (!correction || !allowedUrls.some(url=>urlKey(url) && urlKey(url)===urlKey(item.url)) ||
        (correction.month && item.month!==correction.originalMonth) || !validGuidelineEvidence({...item,...correction})) return item;
    return {...item,url:correction.url,...(correction.month ? {month:correction.month} : {}),sourceVerification:{verifiedTitle:correction.verifiedTitle,verifiedPmid:correction.verifiedPmid || null,verifiedAt:correction.verifiedAt,evidenceUrl:correction.evidenceUrl}};
  });
}
