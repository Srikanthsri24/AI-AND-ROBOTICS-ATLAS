import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const a=require('../src/data/mimic-hand-assembly.ts'),e=require('../src/data/mimic-hand-electrical.ts');
test('the lesson owns every physical connection once, centers before attaching horns and keeps tendons off during first power',()=>{
 const ids=a.mimicFitSteps.flatMap(s=>s.parts);assert.equal(new Set(ids).size,ids.length);
 for(const w of e.mimicWires)assert.equal(ids.filter(id=>id===w.id).length,1);
 const index=id=>a.mimicFitSteps.findIndex(s=>s.parts.includes(id)),usb=index('mimic-usb-cable');
 for(let i=0;i<5;i++){
  assert(index('mimic-servo-'+i)<usb);assert(index('mimic-horn-'+i)>usb);assert(index('mimic-tendon-'+i)>index('mimic-horn-'+i));
  assert(index('mimic-glove-'+i)<index('mimic-wire-flex-'+i));assert(index('mimic-resistor-'+i)<index('mimic-wire-adc-'+i));
 }
});
test('manual fitting cannot advance early, pause freezes progress, and replay/back reset the active fitting pose',()=>{
 let s=a.mimicFitReduce(a.mimicFitInitial(),{type:'begin'});assert.equal(s.index,0);assert.equal(a.mimicFitReduce(s,{type:'next'}),s);
 s=a.mimicFitReduce(s,{type:'fit'});s=a.mimicFitReduce(s,{type:'tick',ms:100});assert(a.mimicFitProgress(s)>0&&a.mimicFitProgress(s)<1);
 s=a.mimicFitReduce(s,{type:'toggle'});assert.deepEqual(a.mimicFitReduce(s,{type:'tick',ms:100}),s);
 s=a.mimicFitReduce(s,{type:'toggle'});for(let i=0;i<20;i++)s=a.mimicFitReduce(s,{type:'tick',ms:100});assert.equal(s.phase,'fitted');
 s=a.mimicFitReduce(s,{type:'next'});assert.equal(s.index,1);assert.equal(s.phase,'ready');assert.equal(a.mimicFitStatus(s,'mimic-palm').progress,1);assert.equal(a.mimicFitStatus(s,'mimic-servo-0').visible,false);
 assert(a.mimicFitStatus(s,'mimic-proximal-0').offset.some(v=>v!==0));s=a.mimicFitReduce(s,{type:'back'});assert.equal(s.index,0);assert.equal(s.phase,'ready');
});
test('automatic assembly ends at the final completed step without losing parts or running after close',()=>{
 let s=a.mimicFitReduce(a.mimicFitReduce(a.mimicFitInitial(),{type:'begin'}),{type:'auto'});
 const visited=new Set();for(let i=0;i<3000;i++){visited.add(s.index);s=a.mimicFitReduce(s,{type:'tick',ms:100});}
 assert.equal(visited.size,a.mimicFitSteps.length);assert.equal(s.index,a.mimicFitSteps.length-1);assert.equal(s.phase,'fitted');assert.equal(s.playing,false);
 for(const step of a.mimicFitSteps)for(const id of step.parts){const status=a.mimicFitStatus(s,id);assert(status.visible);assert.equal(status.progress,1);assert(status.offset.every(v=>v===0));}
 const again=a.mimicFitReduce(s,{type:'auto'});assert.equal(again.index,0);assert.equal(again.phase,'fitting');assert(again.playing&&again.autoplay);
 s=a.mimicFitReduce(s,{type:'close'});assert.equal(s.active,false);assert.equal(a.mimicFitReduce(s,{type:'tick',ms:100}),s);
});
