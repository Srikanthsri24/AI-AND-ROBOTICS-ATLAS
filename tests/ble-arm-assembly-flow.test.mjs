import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const f=require('../src/data/ble-arm-assembly-flow.ts'),a=require('../src/data/rover-arm-assembly.ts');
function calibrate(s,ch){
 for(const action of[{type:'select',channel:ch},{type:'power',source:'logic',on:true},{type:'power',source:'servo',on:true},{type:'connect',connected:true}])s=f.bleArmAssemblyAct(s,action);
 for(const check of['neutral','jog','return'])for(const action of[{type:'request',check},{type:'advance',ms:1500},{type:'observe',check}])s=f.bleArmAssemblyAct(s,action);
 for(const action of[{type:'power',source:'servo',on:false},{type:'power',source:'logic',on:false},{type:'record'}])s=f.bleArmAssemblyAct(s,action);
 return s;
}
test('empty flow cannot skip calibration or prepopulate a mechanical fitting',()=>{
 const s=f.bleArmAssemblyInitial();assert.equal(s.phase,'unloaded-checks');assert.deepEqual(s.assembly.completed,[]);assert.deepEqual(s.assembly.calibrated,[]);assert(!f.bleArmMechanicsReady(s));
 assert.throws(()=>f.bleArmAssemblyAct(s,{type:'begin-mechanics'}),/all six/);assert.throws(()=>f.bleArmAssemblyAct(s,{type:'fit',id:'anchor-base'}),/unloaded/);
});
test('six source-driven checks unlock ordered real-part fitting and partial animation',()=>{
 let s=f.bleArmAssemblyInitial();for(let ch=0;ch<6;ch++){s=calibrate(s,ch);assert.throws(()=>f.bleArmAssemblyAct(s,{type:'select',channel:ch}),/already recorded/);if(ch<5)assert.throws(()=>f.bleArmAssemblyAct(s,{type:'begin-mechanics'}),/all six/);}
 s=f.bleArmAssemblyAct(s,{type:'begin-mechanics'});assert.equal(s.phase,'mechanics');assert.deepEqual(s.assembly.completed,[]);
 assert.throws(()=>f.bleArmAssemblyAct(s,{type:'power',source:'servo',on:true}),/power disconnected/);
 assert.throws(()=>f.bleArmAssemblyAct(s,{type:'fit',id:'base-horn'}),/preceding/);
 for(const fit of a.raArmMechanicalFits){
  const previous=s.assembly.completed.length;s=f.bleArmAssemblyAct(s,{type:'fit',id:fit.id});s=f.bleArmAssemblyAct(s,{type:'advance',ms:500});
  const part=a.raArmAssemblyPart(s.assembly,fit.part);assert(part.visible);assert(Math.abs(part.progress-.5)<1e-10);assert.equal(s.assembly.completed.length,previous);assert(!f.bleArmMechanicsReady(s));
  s=f.bleArmAssemblyAct(s,{type:'advance',ms:500});assert.equal(s.assembly.completed.length,previous+1);
 }
 assert(f.bleArmMechanicsReady(s));assert.equal(s.service.bench.host,false);assert.equal(s.service.bench.servo,false);
});
test('invalid intervals and duplicate fits cannot alter the flow',()=>{
 const s=f.bleArmAssemblyInitial();for(const ms of[-1,Infinity,NaN,60001])assert.throws(()=>f.bleArmAssemblyAct(s,{type:'advance',ms}),RangeError);
 let complete=s;for(let ch=0;ch<6;ch++)complete=calibrate(complete,ch);complete=f.bleArmAssemblyAct(complete,{type:'begin-mechanics'});
 complete=f.bleArmAssemblyAct(complete,{type:'fit',id:'anchor-base'});assert.throws(()=>f.bleArmAssemblyAct(complete,{type:'fit',id:'anchor-base'}),/active/);
 complete=f.bleArmAssemblyAct(complete,{type:'advance',ms:1000});assert.throws(()=>f.bleArmAssemblyAct(complete,{type:'fit',id:'anchor-base'}),/already/);
});
