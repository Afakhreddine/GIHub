import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('fallback updater rejects unverified item-level URL without rewriting seed',()=>{
  const dir=mkdtempSync(join(tmpdir(),'guideline-guard-'));
  try {
    const path=join(dir,'input.json');
    writeFileSync(path,JSON.stringify([{org:'ASGE',year:'2026',month:'Nov',topic:'IBD',urgency:'Routine',title:'Test',summary:'Test summary',url:'https://www.asge.org/home/resources/publications/guidelines/'}]));
    const seed=new URL('../src/data/guidelines.js',import.meta.url);
    const before=readFileSync(seed);
    const result=spawnSync(process.execPath,['scripts/update-guidelines-data.mjs',path],{encoding:'utf8'});
    assert.notEqual(result.status,0);
    assert.match(result.stderr,/verification|source/i);
    assert.deepEqual(readFileSync(seed),before);
  } finally {rmSync(dir,{recursive:true,force:true});}
});
