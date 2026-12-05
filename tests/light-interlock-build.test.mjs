import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/light-interlock-build.ts'),a=require('../src/data/light-interlock-assembly.ts'),c=require('../src/data/light-interlock-connections.ts');
test('53 actions preserve chapter order and gate next until the current real action finishes',()=>{
 assert.equal(d.interlockBuildSteps.length,53);assert.equal(new Set(d.interlockBuildSteps.map(s=>s.id)).size,53);
 assert.deepEqual(d.interlockBuildSteps.slice(0,33).map(s=>s.id),a.interlockAssemblySteps.map(s=>s.id));
 assert.deepEqual(d.interlockBuildSteps.slice(37).map(s=>s.id),c.interlockConnectionSteps.map(s=>s.id));
 let s=d.interlockBuildInitial();for(let i=0;i<53;i++){
  assert.equal(s.step,i);assert.deepEqual(d.interlockBuildNext(s),s);
  s={...s,playing:true};while(s.playing)s=d.interlockBuildAdvance(s,100);
  assert.equal(s.progress,1);const p=d.interlockBuildPose(s);assert.equal(p.mechanical.playing,false);assert.equal(p.terminals.playing,false);assert.equal(p.transport['contact-signal'].playing,false);assert.equal(p.transport['contact-ground'].playing,false);
  const next=d.interlockBuildNext(s);if(i<52){assert.equal(next.step,i+1);assert.equal(next.progress,0);assert.deepEqual(d.interlockBuildPrevious(next),s);}else assert.deepEqual(next,s);s=next;
 }
 assert.throws(()=>d.interlockBuildAdvance(s,101));assert.throws(()=>d.interlockBuildPose({...s,step:53}));
});
test('mechanical completion persists and each harness is held while the other moves',()=>{
 for(let step=33;step<53;step++){const p=d.interlockBuildPose({step,progress:.4,playing:true});assert.deepEqual(p.mechanical,{step:32,progress:1,playing:false});}
 for(const progress of [0,.2,.8,1]){
  let p=d.interlockBuildPose({step:33,progress,playing:true});assert.equal(p.transport['contact-signal'].progress,progress);assert.equal(p.transport['contact-ground'].progress,0);
  p=d.interlockBuildPose({step:34,progress,playing:true});assert.equal(p.transport['contact-signal'].progress,1);assert.equal(p.transport['contact-ground'].progress,progress);
  p=d.interlockBuildPose({step:35,progress,playing:true});assert.equal(p.chapter,'layout');assert.equal(p.transport['contact-signal'].progress,progress);assert.equal(p.transport['contact-ground'].progress,0);
  p=d.interlockBuildPose({step:36,progress,playing:true});assert.equal(p.transport['contact-signal'].progress,1);assert.equal(p.transport['contact-ground'].progress,progress);
 }
 for(let n=0;n<16;n++){const p=d.interlockBuildPose({step:37+n,progress:.4,playing:true});assert.deepEqual(p.connections,c.interlockConnectionPose({step:n,progress:.4,playing:false}));}
});
