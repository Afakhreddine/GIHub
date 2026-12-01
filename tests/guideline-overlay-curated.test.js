import test from 'node:test';
import assert from 'node:assert/strict';
import overlays from '../src/data/guidelineLinkOverlays.js';
import { applyGuidelineOverlays, guidelineItemKey } from '../src/guidelineLinkQuality.js';
import { auditGuidelineSnapshot } from '../scripts/audit-guideline-links.mjs';
import { resolveGuidelineLink } from '../src/guidelineLinks.js';

const expectedPmids = ['41412706','39520459','39078360','39115496','39387777','37498266','37307900','36797162','37245720','34023065','30979521','31439127','29397943','26796695','26621548','25800660','25442089','24703084','22154419','20346452','15990812','15758904'];
const polypCards = [
  {org:'ACG',year:'2024',title:'ACG Clinical Guideline: Colorectal Cancer Post-Polypectomy Surveillance',url:'https://gi.org/guidelines/'},
  {org:'ASGE',year:'2022',title:'ASGE/ACG guideline on post-polypectomy and colonoscopy surveillance intervals update',url:'https://www.asge.org/home/resources/publications/guidelines'},
];

test('only the 22 specifically sourced identities have independent PubMed item destinations', () => {
  assert.equal(Object.keys(overlays).length,22);
  assert.deepEqual(Object.values(overlays).map(value=>value.verifiedPmid),expectedPmids);
  for (const [key,value] of Object.entries(overlays)) {
    assert.match(key,/^ASGE\|\d{4}\|.+/);
    assert.equal(value.url,`https://pubmed.ncbi.nlm.nih.gov/${value.verifiedPmid}/`);
    assert.equal(value.evidenceUrl,value.url);
    assert.match(value.verifiedAt,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(value.originalUrl);
    assert.equal(key,guidelineItemKey({org:'ASGE',year:key.split('|')[1],title:value.verifiedTitle}));
    const changed=applyGuidelineOverlays([{org:'ASGE',year:key.split('|')[1],title:value.verifiedTitle,url:value.originalUrl}],overlays)[0];
    assert.equal(changed.url,value.url);
    assert.equal(resolveGuidelineLink(changed).label,'View source ↗');
    assert.equal(resolveGuidelineLink(changed).url,value.url);
  }
});

test('a full-size repository audit changes only exact identities, retaining unmatched and ambiguous cards', () => {
  const mapped=Object.entries(overlays).map(([key,value])=>({org:'ASGE',year:key.split('|')[1],title:value.verifiedTitle,url:value.originalUrl}));
  const unchanged=Array.from({length:417},(_,index)=>({org:'ASGE',year:'2001',title:`Unmatched guideline ${index}`,url:'https://www.asge.org/home/resources/publications/guidelines'}));
  const data=[...mapped,...polypCards,...unchanged];
  const updated=applyGuidelineOverlays(data,overlays);
  const report=auditGuidelineSnapshot({data,total:441},overlays);
  assert.equal(updated.length,441);
  assert.equal(report.total,441);
  assert.equal(report.corrected,22);
  for (let index=22;index<data.length;index++) assert.strictEqual(updated[index],data[index]);
  for (const card of polypCards) assert.ok(updated.includes(card));
  assert.equal(report.rows.filter(row=>row.oldUrl!==row.newUrl).length,22);
});

test('a shared bad URL, altered year, title, or original URL cannot trigger blanket replacement', () => {
  const [key,correction]=Object.entries(overlays)[0];
  const item={org:'ASGE',year:key.split('|')[1],title:correction.verifiedTitle,url:correction.originalUrl};
  const neighbors=[{...item,title:'Other document'},{...item,year:'2020'},{...item,url:'https://example.org/new'}];
  assert.deepEqual(applyGuidelineOverlays(neighbors,overlays),neighbors);
});
