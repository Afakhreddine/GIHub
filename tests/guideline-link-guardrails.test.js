import test from 'node:test';
import assert from 'node:assert/strict';
import { classifyGuidelineUrl, guidelineItemKey, applyGuidelineOverlays, validGuidelineEvidence, verifyGuidelineSource } from '../src/guidelineLinkQuality.js';
import { resolveGuidelineLink } from '../src/guidelineLinks.js';
import { mergeGuidelineSupplements, validateSchedulePublishRequest, publishGuidelineReview } from '../api/schedule-review-publish.js';
import { dedupeGuidelines, mergeGuidelinesWithOverlays } from '../api/claude.js';

const title = 'ASGE guideline on achalasia';
const item = {org:'ASGE',year:'2020',title,url:'https://www.asge.org/home/resources/publications/guidelines/asge-guideline-achalasia'};
const verified = {url:'https://pubmed.ncbi.nlm.nih.gov/123456/',verifiedTitle:title,verifiedPmid:'123456',verifiedAt:'2026-11-30',evidenceUrl:'https://pubmed.ncbi.nlm.nih.gov/123456/'};

test('exact generic indexes and known 404s classify deterministically without guessing item identity', () => {
  assert.equal(classifyGuidelineUrl('https://www.asge.org/home/resources/publications/guidelines/?x=1'),'generic-index');
  assert.equal(classifyGuidelineUrl(item.url+'/'),'known-dead');
  assert.equal(classifyGuidelineUrl('https://www.asge.org/home/resources/publications/guidelines/interventions-to-improve-adenoma-detection-rates-for-colonoscopy'),'known-dead');
  assert.equal(classifyGuidelineUrl('https://www.asge.org/home/resources/publications/guidelines/real-item'),'item-unverified');
  assert.equal(classifyGuidelineUrl('https://pubmed.ncbi.nlm.nih.gov/123456/',{...verified,title}),'verified-item');
  assert.equal(classifyGuidelineUrl('https://pubmed.ncbi.nlm.nih.gov/123456/'),'item-unverified');
  assert.equal(classifyGuidelineUrl('javascript:alert(1)'),'unavailable');
});

test('unrepaired cache remains present but known dead URL is labeled search', () => {
  assert.equal(resolveGuidelineLink(item).label,'Search PubMed for source ↗');
});

test('identity-keyed corrections retain distinct records sharing a bad URL and reject wrong-title correction', () => {
  const other={...item,title:'ASGE separate methodology'};
  const overlays={[guidelineItemKey(item)]:{...verified,originalUrl:item.url}};
  const result=applyGuidelineOverlays([item,other],overlays);
  assert.equal(result.length,2);
  assert.equal(result[0].url,verified.url);
  assert.equal(result[1].url,other.url);
  assert.equal(result[0].sourceVerification.verifiedTitle,title);
  assert.equal(applyGuidelineOverlays([item],{[guidelineItemKey(item)]:{...verified,verifiedTitle:'Wrong title',originalUrl:item.url}})[0].url,item.url);
  assert.equal(applyGuidelineOverlays([{...item,url:'https://example.org/new'}],overlays)[0].url,'https://example.org/new');
});

test('one identity can whitelist two independently reviewed old URLs without accepting a third', () => {
  const alternate='https://www.asge.org/home/resources/publications/guidelines/achalasia-methodology';
  const overlays={[guidelineItemKey(item)]:{...verified,originalUrls:[item.url,alternate]}};
  const rows=[item,{...item,url:alternate},{...item,url:'https://example.org/other'},{...item,year:'2024',url:alternate},{...item,title:'Different paper',url:alternate}];
  const result=applyGuidelineOverlays(rows,overlays);
  assert.equal(result.length,rows.length);
  assert.deepEqual(result.map(row=>row.url),[verified.url,verified.url,...rows.slice(2).map(row=>row.url)]);
  assert.equal(result[0].sourceVerification.verifiedPmid,'123456');
  assert.equal(result[1].sourceVerification.verifiedPmid,'123456');
});

test('API merge keeps different-title cache records sharing one broken URL', () => {
  assert.equal(dedupeGuidelines([item,{...item,title:'ASGE separate methodology'}]).length,2);
  assert.equal(dedupeGuidelines([{...item,url:'https://pubmed.ncbi.nlm.nih.gov/123456/'},{...item,title:'ASGE separate methodology',url:'https://pubmed.ncbi.nlm.nih.gov/123456/'}]).length,2);
});

test('API overlay is applied after legacy deduplication and preserves total', () => {
  const rows=[item,{...item,title:'ASGE separate methodology'}];
  const overlays={[guidelineItemKey(item)]:{...verified,originalUrl:item.url}};
  const result=mergeGuidelinesWithOverlays(rows,overlays);
  assert.equal(result.length,2);
  assert.equal(result[0].url,verified.url);
  assert.equal(result[1].url,item.url);
});

test('review publishing rejects generic/dead, forged PMID and absent independent evidence', () => {
  const env={GITHUB_TOKEN:'test',GUIDELINE_REVIEW_PUBLISH_TOKEN:'test',GITHUB_PULL_REQUEST_ID:'17'};
  const request=(supplements)=>validateSchedulePublishRequest({body:{workflow:'guidelines',approved:true,token:'test',supplements}},env);
  assert.equal(request([{...item,...verified,url:item.url}]).ok,false);
  assert.equal(request([{...item,...verified,verifiedPmid:'999'}]).ok,false);
  assert.equal(request([{...item,url:verified.url}]).ok,false);
  assert.equal(request([{...item,...verified}]).ok,true);
  assert.throws(()=>mergeGuidelineSupplements([],[{...item,url:item.url}]),/verification|source/i);
  assert.equal(validGuidelineEvidence({...item,...verified}),true);
});

test('unverified item URLs are not presented as verified sources', () => {
  assert.match(resolveGuidelineLink({title:'Distinct document',url:'https://www.guidelinecentral.com/guideline/12345/'}).label,/unverified/i);
  assert.equal(classifyGuidelineUrl('https://www.guidelinecentral.com/guideline/12345/'),'item-unverified');
  assert.equal(classifyGuidelineUrl('https://www.guidelinecentral.com/'),'generic-index');
});

test('prospective PubMed verification compares live title and year, not self-reported evidence',async()=>{
  const input={...item,...verified};
  const source=async()=>({ok:true,json:async()=>({result:{'123456':{title,pubdate:'2020 Jan'}}})});
  assert.equal(await verifyGuidelineSource(input,source),true);
  const forged=async()=>({ok:true,json:async()=>({result:{'123456':{title:'Unrelated research paper',pubdate:'2020 Jan'}}})});
  assert.equal(await verifyGuidelineSource(input,forged),false);
  assert.equal(await verifyGuidelineSource({...input,year:'2024'},source),false);
  assert.equal(await verifyGuidelineSource({...input,url:'https://www.guidelinecentral.com/guideline/12345/',evidenceUrl:'https://www.guidelinecentral.com/guideline/12345/',verifiedPmid:''},source),false);
});

test('publish refuses a forged publication before any GitHub mutation',async()=>{
  const prior=globalThis.fetch;
  const calls=[];
  globalThis.fetch=async url=>{calls.push(url);return {ok:true,json:async()=>({result:{'123456':{title:'Another article',pubdate:'2020'}}})};};
  try {
    const result=await publishGuidelineReview({owner:'test',repo:'test',token:'test',pullNumber:17},{supplements:[{...item,...verified}]});
    assert.equal(result.ok,false);
    assert.match(result.reason,/independent pubmed/i);
    assert.equal(calls.length,1);
    assert.match(calls[0],/eutils.ncbi.nlm.nih.gov/);
  } finally {globalThis.fetch=prior;}
});
