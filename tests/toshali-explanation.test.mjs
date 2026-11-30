import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import os from'node:os';import path from'node:path';import{execFileSync}from'node:child_process';
import{classifyPhrase,explainPhrase,minimumLead}from'../src/data/toshali-matcher.mjs';
const data=JSON.parse(fs.readFileSync(new URL('../src/data/toshali-exhibit.json',import.meta.url)));
test('trace uses the same normalized, deduplicated words and fraction as the actual classifier',()=>{
 const x=explainPhrase('SHOW me PIPILI APPLIQUÉ please please',data.crafts);
 assert.deepEqual(x.inputTokens,['pipili','applique']);assert.deepEqual(x.ignoredWords,['show','me','please']);assert.equal(x.duplicatesRemoved,0);
 const row=x.comparisons.find(r=>r.id==='chandua');assert.deepEqual(row.comparison.sharedTokens,['pipili','applique']);assert.equal(row.comparison.numerator,4);assert.equal(row.comparison.denominator,4);assert.equal(row.score,1);assert.equal(x.decision.passesLead,true);
 const repeated=explainPhrase('show me pattachitra pattachitra',data.crafts);assert.deepEqual(repeated.inputTokens,['pattachitra']);assert.equal(repeated.duplicatesRemoved,1);assert.deepEqual(explainPhrase('ｐａｔｔａｃｈｉｔｒａ',data.crafts).inputTokens,['pattachitra']);
});
test('mixed and unfamiliar traces explain rejection without inventing an empty best example',()=>{
 const mixed=explainPhrase('pattachitra or tarakasi',data.crafts);assert.equal(mixed.result.reason,'ambiguous');assert.equal(mixed.decision.topScore,2/3);assert.equal(mixed.decision.lead,0);assert.equal(mixed.decision.passesSimilarity,true);assert.equal(mixed.decision.passesLead,false);
 for(const phrase of['train schedule','show me please','']){
  const x=explainPhrase(phrase,data.crafts);assert.equal(x.result.reason,'unfamiliar');assert.ok(x.comparisons.every(row=>row.comparison===null&&row.score===0));assert.equal(x.decision.passesSimilarity,false);
 }
});
test('all supplied Odia/English cases have exact count fractions consistent with classification',()=>{
 for(const trial of data.trials){const x=explainPhrase(trial.phrase,data.crafts);assert.deepEqual(x.result,classifyPhrase(trial.phrase,data.crafts));assert.equal(x.result.craftId,trial.expected);for(const row of x.comparisons)if(row.comparison){const c=row.comparison;assert.equal(c.numerator/c.denominator,row.score);assert.ok(c.sharedTokens.every(t=>x.inputTokens.includes(t)&&c.exampleTokens.includes(t)));}}
 assert.deepEqual(explainPhrase('ପଟ୍ଟଚିତ୍ର',data.crafts).inputTokens,['ପଟ୍ଟଚିତ୍ର']);assert.equal(explainPhrase('not pattachitra',data.crafts).result.craftId,'pattachitra');
});
test('an exact one-fifth lead passes even when floating subtraction would fall just short',()=>{
 const crafts=[{id:'best',examples:['alpha beta']},{id:'next',examples:['alpha beta gamma']}],x=explainPhrase('alpha beta',crafts);
 assert.ok(1-.8<minimumLead);assert.equal(x.decision.passesLead,true);assert.equal(x.result.craftId,'best');assert.equal(x.result.reason,'match');
 const below=explainPhrase('alpha beta',[{id:'first',examples:['alpha beta gamma']},{id:'second',examples:['alpha beta gamma delta']}]);assert.equal(below.decision.passesLead,false);assert.equal(below.result.reason,'ambiguous');
 const cutoff=explainPhrase('alpha beta gamma',[{id:'exact',examples:['alpha']},{id:'none',examples:['delta']}]);assert.equal(cutoff.decision.topScore,.5);assert.equal(cutoff.result.craftId,'exact');
});
test('the existing downloadable matcher verification package still executes after the explanation extension',()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-toshali-package-'));
 try{for(const[file,source]of[['toshali-matcher.mjs','src/data/toshali-matcher.mjs'],['toshali-exhibit.json','src/data/toshali-exhibit.json'],['check-toshali-exhibit.mjs','public/project-files/check-toshali-exhibit.mjs']])fs.copyFileSync(new URL('../'+source,import.meta.url),path.join(folder,file));
 const out=execFileSync(process.execPath,[path.join(folder,'check-toshali-exhibit.mjs')],{encoding:'utf8'});assert.match(out,/Unicode normalization and fallback checks passed/);
 }finally{fs.rmSync(folder,{recursive:true,force:true});}
});
