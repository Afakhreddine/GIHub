import test from 'node:test';
import assert from 'node:assert/strict';
import overlays from '../src/data/guidelineLinkOverlays.js';
import { applyGuidelineOverlays, guidelineItemKey } from '../src/guidelineLinkQuality.js';
import { auditGuidelineSnapshot } from '../scripts/audit-guideline-links.mjs';
import { resolveGuidelineLink } from '../src/guidelineLinks.js';

const expectedPmids = ['41412706','39520459','39078360','39115496','39387777','37498266','37307900','36797162','37245720','34023065','30979521','31439127','29397943','26796695','26621548','25800660','25442089','24703084','22154419','20346452','15990812','15758904'];
const round2 = ['42788918','40266165','39545899','39177519','39177519','38935015','36517309','35183359','25733126','25480097','25480099'];
const gastrostomyMethodologyUrl='https://www.asge.org/home/resources/publications/guidelines/american-society-for-gastrointestinal-endoscopy-guideline-on-gastrostomy-feeding-tubes--methodology-and-review-of-evidence';

test('second tranche has eleven exact reviewed identities and repairs the alternate gastrostomy URL', () => {
  assert.equal(Object.keys(overlays).length,40);
  assert.deepEqual(Object.values(overlays).slice(22,33).map(value=>value.verifiedPmid),round2);
  const original=overlays['ASGE|2025|american society for gastrointestinal endoscopy guideline on gastrostomy feeding tubes: summary and recommendations'];
  assert.deepEqual(original.originalUrls,[original.originalUrl,gastrostomyMethodologyUrl]);
  const duplicate={org:'ASGE',year:'2025',title:original.verifiedTitle,url:gastrostomyMethodologyUrl};
  assert.equal(applyGuidelineOverlays([duplicate],overlays)[0].url,original.url);
  assert.equal(applyGuidelineOverlays([{...duplicate,year:'2024'}],overlays)[0].url,gastrostomyMethodologyUrl);
});
const polypCards = [
  {org:'ACG',year:'2024',title:'ACG Clinical Guideline: Colorectal Cancer Post-Polypectomy Surveillance',url:'https://gi.org/guidelines/'},
  {org:'ASGE',year:'2022',title:'ASGE/ACG guideline on post-polypectomy and colonoscopy surveillance intervals update',url:'https://www.asge.org/home/resources/publications/guidelines'},
];

test('both curated tranches use independently sourced item destinations', () => {
  assert.equal(Object.keys(overlays).length,40);
  assert.deepEqual(Object.values(overlays).slice(0,22).map(value=>value.verifiedPmid),expectedPmids);
  for (const [key,value] of Object.entries(overlays)) {
    assert.match(key,/^ASGE\|\d{4}\|.+/);
    assert.equal(value.url,`https://pubmed.ncbi.nlm.nih.gov/${value.verifiedPmid}/`);
    assert.equal(value.evidenceUrl,value.url);
    assert.match(value.verifiedAt,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(value.originalUrl);
    assert.equal(key,guidelineItemKey({org:'ASGE',year:key.split('|')[1],title:value.verifiedTitle}));
    const changed=applyGuidelineOverlays([{org:'ASGE',year:key.split('|')[1],title:value.verifiedTitle,url:value.originalUrl,...(value.originalMonth ? {month:value.originalMonth} : {})}],overlays)[0];
    assert.equal(changed.url,value.url);
    assert.equal(resolveGuidelineLink(changed).label,'View source ↗');
    assert.equal(resolveGuidelineLink(changed).url,value.url);
  }
});

test('a full-size repository audit changes only exact identities, retaining unmatched and ambiguous cards', () => {
  const mapped=Object.entries(overlays).map(([key,value])=>({org:'ASGE',year:key.split('|')[1],title:value.verifiedTitle,url:value.originalUrl,...(value.originalMonth ? {month:value.originalMonth} : {})}));
  const gastrostomy=overlays['ASGE|2025|american society for gastrointestinal endoscopy guideline on gastrostomy feeding tubes: summary and recommendations'];
  mapped.push({org:'ASGE',year:'2025',title:gastrostomy.verifiedTitle,url:gastrostomyMethodologyUrl});
  const unchanged=Array.from({length:399},(_,index)=>({org:'ASGE',year:'2001',title:`Unmatched guideline ${index}`,url:'https://www.asge.org/home/resources/publications/guidelines'}));
  const data=[...mapped,...polypCards,...unchanged];
  const updated=applyGuidelineOverlays(data,overlays);
  const report=auditGuidelineSnapshot({data,total:442},overlays);
  assert.equal(updated.length,442);
  assert.equal(report.total,442);
  assert.equal(report.corrected,41);
  for (let index=41;index<data.length;index++) assert.strictEqual(updated[index],data[index]);
  for (const card of polypCards) assert.ok(updated.includes(card));
  assert.equal(report.rows.filter(row=>row.oldUrl!==row.newUrl).length,41);
});

test('a shared bad URL, altered year, title, or original URL cannot trigger blanket replacement', () => {
  const [key,correction]=Object.entries(overlays)[0];
  const item={org:'ASGE',year:key.split('|')[1],title:correction.verifiedTitle,url:correction.originalUrl};
  const neighbors=[{...item,title:'Other document'},{...item,year:'2020'},{...item,url:'https://example.org/new'}];
  assert.deepEqual(applyGuidelineOverlays(neighbors,overlays),neighbors);
});

test('third tranche repairs seven exact cards, including polyp row217, with no adjacent substitutions', () => {
  const cases=[
    ['2022','Adverse events associated with EUS and EUS-guided procedures (2022 full version)','https://www.asge.org/home/resources/publications/guidelines','34711402'],
    ['2016','The role of endoscopy in the diagnosis and treatment of cystic pancreatic neoplasms (2016)','https://www.asge.org/home/resources/publications/guidelines/the-role-of-endoscopy-in-the-diagnosis-and-treatment-of-cystic-pancreatic-neoplasms','27206409'],
    ['2016','The role of endoscopy in the diagnosis and treatment of inflammatory pancreatic fluid collections (2016)','https://www.asge.org/home/resources/publications/guidelines/the-role-of-endoscopy-in-the-diagnosis-and-treatment-of-inflammatory-pancreatic-fluid-collections','26796695'],
    ['2015','The role of endoscopy in the management of GERD (2015)','https://www.asge.org/home/resources/publications/guidelines/role-of-endoscopy-in-gerd','25863867'],
    ['2015','The role of endoscopy in dyspepsia (2015)','https://www.asge.org/home/resources/publications/guidelines/the-role-of-endoscopy-in-dyspepsia','26032200'],
    ['2015','The role of endoscopy in the bariatric surgery patient (2015)','https://www.asge.org/home/resources/publications/guidelines/the-role-of-endoscopy-in-the-bariatric-surgery-patient','25733126'],
    ['2020','Recommendations for follow-up after colonoscopy and polypectomy: A Consensus Update by the US Multi-Society Task Force on Colorectal Cancer','https://www.asge.org/home/resources/publications/guidelines/recommendations-for-follow-up-after-colonoscopy-and-polypectomy-a-consensus-update-by-the-us-multi-society-task-force-on-colorectal-cancer','32044106'],
  ];
  const cards=cases.map(([year,title,url])=>({org:'ASGE',year,title,url,month:title.includes('GERD')?'September':'February'}));
  const unchanged=[...polypCards,{org:'ASGE',year:'2020',title:'US Multi-Society Task Force on Colorectal Cancer: recommendations for follow-up after colonoscopy and polypectomy (2020)',url:'https://www.asge.org/home/resources/publications/guidelines/us-multi-society-task-force-colorectal-cancer-follow-up-polypectomy-2020'}];
  const input=[...cards,...unchanged,...Array.from({length:432},(_,i)=>({org:'ASGE',year:'2001',title:`Other ${i}`,url:'https://www.asge.org/home/resources/publications/guidelines'}))];
  const output=applyGuidelineOverlays(input,overlays);
  assert.equal(input.length,442);
  assert.equal(output.length,442);
  cases.forEach(([,title,,pmid],i)=>{
    assert.equal(output[i].url,`https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,title);
    assert.equal(output[i].title,input[i].title);
  });
  assert.equal(output[3].month,'June'); // Crossref DOI 10.1016/j.gie.2015.02.021: published-print 2015-06
  for (let i=7;i<input.length;i++) assert.strictEqual(output[i],input[i]);
  assert.equal(auditGuidelineSnapshot({data:input,total:442},overlays).corrected,7);
  assert.equal(applyGuidelineOverlays([{...cards[6],url:cards[0].url}],overlays)[0].url,cards[0].url);
});
