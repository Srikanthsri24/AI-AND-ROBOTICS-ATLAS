import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const o=require('../src/data/ble-arm-operation.ts'),w=require('../src/data/ble-arm-wiring.ts'),b=require('../src/data/ble-arm-bench.ts');
function wired(){let s=w.bleArmWiringInitial();for(const fit of w.bleArmWireFits)s=w.bleArmWiringAdvance(w.bleArmWiringStart(s,fit.id),1200);return s;}
function powered(){let s=o.bleArmOperationInitial(wired());s=o.bleArmOperationPower(s,'logic',true);s=o.bleArmOperationPower(s,'servo',true);return o.bleArmOperationConnect(s,true);}
test('operating stage requires all real final connections and begins off, unarmed and unchecked',()=>{
 assert.throws(()=>o.bleArmOperationInitial(w.bleArmWiringInitial()),/every final wiring/);const wiring=wired(),s=o.bleArmOperationInitial(wiring);assert(!s.bench.host&&!s.bench.servo&&!s.bench.controller.armed);assert.equal(s.observed.length,0);assert(!o.bleArmOperationReady(s));assert.throws(()=>o.bleArmOperationPower(s,'servo',true),/USB controller logic/);assert.throws(()=>o.bleArmOperationRequest(s,'home'),/Power the completed bench/);assert(w.bleArmWiringReady(wiring));
});
test('H and six source jog/return pairs require actual settled pulses and assembled poses on all channels',()=>{
 let s=powered();assert.equal(o.bleArmOperatingChecks.length,13);assert.throws(()=>o.bleArmOperationObserve(s,'home'),/Request/);assert.throws(()=>o.bleArmOperationRequest(s,'0-jog'),/in order/);
 for(const check of o.bleArmOperatingChecks){const before=s.bench.pose.angles;s=o.bleArmOperationRequest(s,check.id);assert.throws(()=>o.bleArmOperationObserve(s,check.id),/Wait/);assert.throws(()=>o.bleArmOperationRequest(s,check.id),/in order/);s=o.bleArmOperationAdvance(s,1500);if(check.units===2)assert.notEqual(s.bench.pose.angles[check.channel],before[check.channel]);s=o.bleArmOperationObserve(s,check.id);assert.equal(s.observed.at(-1).id,check.id);for(let ch=0;ch<6;ch++)assert(Math.abs(s.observed.at(-1).pulses[ch]-b.bleArmDeliveredPulse(1500+8*(check.channel===ch?check.units:0)))<1e-8);}
 assert(o.bleArmOperationReady(s));assert(s.bench.controller.current.every(v=>v===0));assert.throws(()=>o.bleArmOperationRequest(s,'home'),/in order/);
});
test('power sequence prevents USB removal under servo power and clears stale observations without resetting the held pose',()=>{
 let s=powered();s=o.bleArmOperationObserve(o.bleArmOperationAdvance(o.bleArmOperationRequest(s,'home'),1500),'home');assert.throws(()=>o.bleArmOperationPower(s,'logic',false),/servo supply off/);const angles=s.bench.pose.angles;s=o.bleArmOperationPower(s,'servo',false);assert.equal(s.observed.length,0);assert.equal(s.requested,null);assert.deepEqual(s.bench.pose.angles,angles);s=o.bleArmOperationPower(s,'logic',false);assert(!s.bench.logic&&!s.bench.connected);assert(!o.bleArmOperationReady(s));
});
test('a missing lead, wrong mode, unsettled joint or failed driver cannot be confirmed',()=>{
 let s=powered();s=o.bleArmOperationAdvance(o.bleArmOperationRequest(s,'home'),1500);
 assert.throws(()=>o.bleArmOperationObserve({...s,bench:{...s.bench,harness:{...s.bench.harness,ends:{...s.bench.harness.ends,signal:[12,0,0,0,0,0]}}}},'home'),/Wait/);
 assert.throws(()=>o.bleArmOperationObserve({...s,bench:{...s.bench,pose:{...s.bench.pose,status:['moving',...s.bench.pose.status.slice(1)]}}},'home'),/Wait/);
 assert.throws(()=>o.bleArmOperationObserve({...s,bench:{...s.bench,uart:false}},'home'),/Wait/);
 assert.throws(()=>o.bleArmOperationRequest({...powered(),bench:{...powered().bench,controller:{...powered().bench.controller,halted:true}}},'home'),/Power/);
});
test('disconnecting the phone does not fake completed motion checks or cancel source targets',()=>{
 let s=powered();s=o.bleArmOperationObserve(o.bleArmOperationAdvance(o.bleArmOperationRequest(s,'home'),1500),'home');s=o.bleArmOperationRequest(s,'0-jog');s=o.bleArmOperationAdvance(s,5);const target=s.bench.controller.target[0];s=o.bleArmOperationConnect(s,false);s=o.bleArmOperationAdvance(s,1500);assert.equal(s.bench.controller.target[0],target);assert.equal(s.bench.controller.current[0],2);assert.throws(()=>o.bleArmOperationObserve(s,'0-jog'),/Wait/);s=o.bleArmOperationConnect(s,true);s=o.bleArmOperationObserve(s,'0-jog');assert.equal(s.observed.length,2);
});
