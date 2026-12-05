import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);const d=require('../src/data/light-interlock-save.ts'),r=require('../src/data/light-interlock-runtime.ts');
test('saved build pauses exact in-flight progress and cannot unlock programming before completion',()=>{
 const s={...d.interlockSavedInitial(),chapter:1,build:{step:35,progress:.374,playing:true},programmed:true,observations:[]},saved=d.interlockRestore(d.interlockSave(s));assert.equal(saved.chapter,0);assert.deepEqual(saved.build,{step:35,progress:.374,playing:false});assert.equal(saved.programmed,false);
 const complete={...s,build:{step:52,progress:1,playing:false}};assert.equal(d.interlockRestore(d.interlockSave(complete)).chapter,1);
 for(const bad of[null,'{','{}',JSON.stringify({...saved,build:{...saved.build,step:53}}),JSON.stringify({...saved,build:{...saved.build,playing:true}}),JSON.stringify({...saved,chapter:1})])assert.deepEqual(d.interlockRestore(bad),d.interlockSavedInitial());
});
test('records require a prepared powered controller and preserve actual command versus light evidence',()=>{
 const p={usb:true,usbBusy:false,lidLow:true,startLow:true,ledLoop:false,angle:0};assert.equal(d.interlockObservation(r.interlockRuntimeInitial(),p,1),null);
 let s={...r.interlockRuntimeInitial(),programmed:true};s=r.interlockRuntimeAdvance(s,{...p,startLow:false},20);s=r.interlockRuntimeAdvance(s,p,20);s=r.interlockRuntimeAdvance(s,p,40);const row=d.interlockObservation(s,p,1);assert.equal(row.command,true);assert.equal(row.lit,false);assert.equal(row.running,true);
 assert.equal(d.interlockObservation(s,{...p,usb:false},2),null);const saved={version:1,chapter:1,build:{step:52,progress:1,playing:false},programmed:false,observations:[row]};assert.deepEqual(d.interlockRestore(d.interlockSave(saved)).observations,[row],'Historical trials survive an interrupted re-upload');assert.match(d.interlockObservationsCsv([row]),/true,false,true/);
 assert.deepEqual(d.interlockRestore(JSON.stringify({...saved,observations:[{...row,lit:true,command:false}]})),d.interlockSavedInitial());
});
