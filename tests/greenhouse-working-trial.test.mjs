import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-working-trial.ts'),{greenhouseWiringPose}=require('../src/data/greenhouse-wiring-workflow.ts'),{greenhouseLoadModelProgram,greenhouseModelProgramInitial}=require('../src/data/greenhouse-programming.ts'),{greenhouseOperationInitial}=require('../src/data/greenhouse-operation.ts'),{greenhouseFluidInventory}=require('../src/data/greenhouse-fluid.ts');
function input(){const pose=greenhouseWiringPose(37),program=greenhouseLoadModelProgram(greenhouseModelProgramInitial(),greenhouseOperationInitial(120),{wires:new Set(),shieldSeated:true,usbSeated:true,usbOn:true,loadOn:false,barrelSeated:true,atMs:0},'greenhouse',{dry:570,wet:300}).program;return{fittings:pose.fittings,usb:pose.usb,network:pose.network,program,shieldSeated:true,usbOn:true,loadOn:true,host:{address:'192.168.4.10',mask:'255.255.255.0'},pageOpen:true,soilAdc:570,temperatureAdc:164};}
const initial=()=>d.greenhouseWorkingInitial(greenhouseOperationInitial(120));
test('control, physical transport and two-second dashboard sampling share one causal timeline',()=>{
 const s=d.greenhouseWorkingAdvance(initial(),input(),2500);assert.equal(s.operation.controller.clockMs,2500);assert.equal(s.operation.pumpPoweredMs,1400);assert.equal(s.operation.fluid.catchMl,0);assert.equal(s.operation.fluid.potMl,0);assert.ok(s.operation.fluid.drawnMl>1.39&&s.operation.fluid.drawnMl<1.41);assert.equal(s.telemetry.requests,2);assert.equal(s.telemetry.receivedAtMs,2000);assert.equal(s.telemetry.reading.valid,true);assert.equal(s.telemetry.reading.fan,true);assert.equal(s.telemetry.reading.pump,false);assert.ok(Math.abs(greenhouseFluidInventory(s.operation.fluid)-120)<1e-8);
});
test('network removal marks the packet stale immediately while local motors and water continue',()=>{
 const i=input();let connected=d.greenhouseWorkingAdvance(initial(),i,500),offline=structuredClone(connected);const lastPacket=offline.telemetry.reading,off={...i,network:{...i.network,host:.999}};offline=d.greenhouseWorkingAdvance(offline,off,0);assert.equal(offline.telemetry.fresh,false);assert.deepEqual(offline.telemetry.reading,lastPacket);assert.equal(offline.operation.pumpPowered,true);
 connected=d.greenhouseWorkingAdvance(connected,i,3000);offline=d.greenhouseWorkingAdvance(offline,off,3000);assert.deepEqual(offline.operation,connected.operation);assert.equal(offline.telemetry.fresh,false);
});
test('a partly fitted motor output stops real motion without inventing a change to the Uno command',()=>{
 const i=input(),running=d.greenhouseWorkingAdvance(initial(),i,500),cut=structuredClone(i);cut.fittings.pump.negative[1]=.999;const s=d.greenhouseWorkingAdvance(running,cut,0);assert.equal(s.operation.controller.pump,true);assert.equal(s.operation.pumpPowered,false);assert.equal(s.operation.fluid,running.operation.fluid);assert.match(d.greenhouseWorkingStatus(s,cut).pump,/output path incomplete/);
});
test('USB disconnection resets the controller and motor power while retaining physical water',()=>{
 const i=input(),before=d.greenhouseWorkingAdvance(initial(),i,500),cut={...i,usb:{...i.usb,unoWithdrawal:.001}},s=d.greenhouseWorkingAdvance(before,cut,0);assert.equal(s.operation.controller.clockMs,0);assert.equal(s.operation.pumpPowered,false);assert.equal(s.operation.fanPowered,false);assert.equal(s.operation.fluid,before.operation.fluid);assert.equal(s.telemetry.fresh,false);
});
test('frame partitioning does not change motor timing, water or dashboard packets',()=>{
 const i=input();let whole=d.greenhouseWorkingAdvance(initial(),i,6000),parts=initial();for(let n=0;n<120;n++)parts=d.greenhouseWorkingAdvance(parts,i,50);assert.deepEqual(parts,whole);
});
test('wrong host setup and calibration firmware never masquerade as a live greenhouse page',()=>{
 const i=input(),wrong=d.greenhouseWorkingAdvance(initial(),{...i,host:{...i.host,address:'192.168.1.10'}},500);assert.equal(wrong.operation.pumpPowered,true);assert.equal(wrong.telemetry.reading,null);assert.equal(wrong.telemetry.fresh,false);
 const calibration={...i,program:{kind:'calibration',references:null,loadedAtMs:0}},s=d.greenhouseWorkingAdvance(initial(),calibration,500);assert.equal(s.operation.pumpPowered,false);assert.equal(s.operation.fanPowered,false);assert.equal(s.telemetry.reading,null);assert.throws(()=>d.greenhouseWorkingAdvance(s,i,-1),RangeError);
});
test('a page response reports the Uno command, not imaginary motor feedback',()=>{
 const i={...input(),loadOn:false,pageOpen:false};let s=d.greenhouseWorkingAdvance(initial(),i,500);assert.equal(s.operation.controller.pump,true);assert.equal(s.operation.pumpPowered,false);s=d.greenhouseWorkingAdvance(s,{...i,pageOpen:true},0);assert.equal(s.telemetry.reading.pump,true);assert.equal(s.operation.pumpPowered,false);assert.match(d.greenhouseWorkingStatus(s,i).pump,/load supply unavailable/);
});
test('delivered water does not silently replace the measured soil signal',()=>{
 const f=require('../src/data/greenhouse-fluid.ts'),op=greenhouseOperationInitial(120);op.fluid=f.greenhouseFluidAdvance(f.greenhouseFluidInitial(120,'pot'),{powered:true},15500);const before=op.fluid.potMl,s=d.greenhouseWorkingAdvance(d.greenhouseWorkingInitial(op),input(),2000);assert.ok(s.operation.fluid.potMl>before);assert.equal(s.operation.controller.raw,570);assert.equal(s.operation.controller.moisture,0);
});
