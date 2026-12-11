import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/data/recycling82-demonstration.ts',import.meta.url),'utf8');
const js=ts.transpile(source,{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022});
const {recycling82DemonstrationRest:rest,recycling82DemonstrationStep:step}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const input=()=>({clean:true,usbReady:false,logicPowered:false,fresh:false,gateClosed:true,surface:null,reference:null,usable:false,onGate:false,calibration:{black:false,white:false,blue:false,green:false},empty:true,home:true,loaded:false,uploadFailed:false,motorReady:false,controller:{phase:'off',reason:'A real fault',exitSeen:false,confirmed:0,rewards:0},collected:null});
const phase=(name,sample=0)=>({...rest(),phase:name,entered:true,elapsed:1300,sample});
test('a changed bench cannot be silently reset or played; stop submits a real stop',()=>{
 const denied=step(rest(),{...input(),clean:false},10,{type:'start',sample:0});assert.equal(denied.state.phase,'fault');assert.deepEqual(denied.actions,['stop']);
 const start=step(rest(),input(),10,{type:'start',sample:1});assert.deepEqual(start.actions,['fit-usb','logic-on']);assert.equal(start.state.sample,1);
 const stopped=step(start.state,input(),10,{type:'stop'});assert.equal(stopped.state.phase,'stopped');assert.deepEqual(stopped.actions,['stop']);
});
test('elapsed time cannot substitute for actual contacts, fresh reflected light or a completed capture',()=>{
 let s=phase('usb');for(let i=0;i<10;i++)s=step(s,input(),100).state;assert.equal(s.phase,'usb');
 const r={...input(),logicPowered:true,surface:'reference',reference:'black',usable:true};
 assert.deepEqual(step(phase('black'),r,20).actions,[]);
 const capture=step(phase('black'),{...r,fresh:true},20);assert.deepEqual(capture.actions,['capture-black']);assert.equal(capture.state.phase,'black');
 const accepted=step(capture.state,{...r,fresh:true,calibration:{...r.calibration,black:true}},20);assert.equal(accepted.state.phase,'white');
 const stale=step(phase('blue'),{...r,fresh:true,surface:'tag',onGate:false},20);assert.deepEqual(stale.actions,[]);
});
test('program, motor and arm gates cannot be skipped by delays or a UI route',()=>{
 const i={...input(),logicPowered:true};
 assert.equal(step(phase('load'),i,100).state.phase,'load');assert.equal(step(phase('power'),i,100).state.phase,'power');assert.equal(step(phase('arm'),i,100).state.phase,'arm');
 assert.equal(step(phase('load'),{...i,uploadFailed:true},10).state.phase,'fault');
 assert.equal(step(phase('run'),{...i,controller:{...i.controller,phase:'fault'}},10).state.message,'A real fault');
 assert.deepEqual(step(phase('green'),{...i,logicPowered:false},10).actions,['stop']);
});
test('all three successful stories require exact actual tray, exit and controller result',()=>{
 for(const sample of[0,1,2]){const i={...input(),logicPowered:true,collected:sample,controller:{phase:'complete',reason:'Observed',exitSeen:true,confirmed:1,rewards:sample===2?0:1}};
 const before=JSON.stringify(i),result=step(phase('run',sample),i,10);assert.equal(result.state.phase,'done');assert.deepEqual(result.actions,[]);assert.equal(JSON.stringify(i),before);
 for(const changed of[{collected:(sample+1)%3},{controller:{...i.controller,exitSeen:false}},{controller:{...i.controller,rewards:9}},{controller:{...i.controller,confirmed:0}}])assert.equal(step(phase('run',sample),{...i,...changed},10).state.phase,'fault');
 }
});
test('invalid clocks fail and an unanswered real preparation ends stopped in a fault',()=>{
 assert.throws(()=>step(rest(),input(),NaN),RangeError);assert.throws(()=>step(rest(),input(),101),RangeError);
 assert.equal(step({...phase('usb'),elapsed:30000},input(),10).state.phase,'fault');
});
