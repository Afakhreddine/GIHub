import test from 'node:test';
import assert from 'node:assert/strict';
import { auditGuidelineSnapshot } from '../scripts/audit-guideline-links.mjs';
import { guidelineItemKey } from '../src/guidelineLinkQuality.js';
import { KNOWN_BROKEN_GUIDELINE_URLS } from '../src/data/knownBrokenGuidelineUrls.js';

const sample={data:[
  {org:'ASGE',year:'2020',title:'Old',url:'https://www.asge.org/home/resources/publications/guidelines/'},
  {org:'ASGE',year:'2020',title:'Dead',url:'https://www.asge.org/home/resources/publications/guidelines/asge-guideline-achalasia'},
  {org:'ASGE',year:'2020',title:'Good',url:'https://pubmed.ncbi.nlm.nih.gov/123456/'}
],total:3};

test('audit exposes old/new classifications and unresolved counts without dropping rows',()=>{
  const report=auditGuidelineSnapshot(sample);
  assert.equal(report.total,3);
  assert.equal(report.rows.length,3);
  assert.equal(report.unresolved,3);
  assert.equal(report.linkFailures,2);
  assert.equal(report.unverified,1);
  assert.equal(report.distinctKnownDeadUrls,1);
  assert.equal(report.rows[0].old,'generic-index');
  assert.equal(report.rows[1].old,'known-dead');
  assert.equal(report.rows[2].old,'item-unverified');
  assert.equal(report.rows[1].key,guidelineItemKey(sample.data[1]));
});

test('audit rejects truncated snapshot totals rather than reporting partial coverage',()=>{
  assert.throws(()=>auditGuidelineSnapshot({...sample,total:4}),/total/i);
});

test('audit uses observed 404 probes, not historical dead list, for snapshot disjoint counts',()=>{
  const probed=[...KNOWN_BROKEN_GUIDELINE_URLS].slice(0,85);
  const generic=Array.from({length:137},(_,i)=>({...sample.data[0],title:`Generic ${i}`}));
  const dead=Array.from({length:107},(_,i)=>({...sample.data[1],title:`Dead ${i}`,url:probed[i%85]}));
  const other=Array.from({length:197},(_,i)=>({...sample.data[2],title:`Other ${i}`,url:i<5?[...KNOWN_BROKEN_GUIDELINE_URLS][85+i]:sample.data[2].url}));
  const snapshot={data:[...generic,...dead,...other],total:441};
  const observations={checks:probed.map(url=>({url,status:404}))};
  const report=auditGuidelineSnapshot(snapshot,{},observations);
  assert.equal(report.total,441);
  assert.equal(report.counts.old['generic-index'],137);
  assert.equal(report.counts.old['known-dead'],107);
  assert.equal(report.distinctKnownDeadUrls,85);
  assert.equal(report.unverified,197);
});
