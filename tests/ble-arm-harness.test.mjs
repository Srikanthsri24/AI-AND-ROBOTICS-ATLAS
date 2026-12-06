import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const h=require('../src/data/ble-arm-harness.ts'),p=require('../src/data/ble-arm-power.ts');
const {Vector3}=require('three');
const neutral=[0,-.3,-.7,.35,0,.25];
test('servo cases follow upstream joints and exclude their own shaft rotation',()=>{
 const before=h.bleArmServoFrames(neutral);
 for(let joint=0;joint<6;joint++){
  const a=[...neutral];a[joint]+=.2;const after=h.bleArmServoFrames(a);
  for(let ch=0;ch<=joint;ch++)assert.deepEqual(after[ch].elements,before[ch].elements,`case ${ch} moved with its own/downstream shaft ${joint}`);
  if(joint<5)assert.notDeepEqual(after[joint+1].elements,before[joint+1].elements);
 }
 assert.throws(()=>h.bleArmServoFrames([0,0]),RangeError);
 assert.throws(()=>h.bleArmServoFrames([0,0,0,0,0,NaN]),RangeError);
});
test('six independent three-wire connections open only their own channel or conductor',()=>{
 const initial=h.bleArmHarnessInitial(),power=p.bleArmPowerInitial();
 assert(h.bleArmHarnessLeads(initial,power).every(l=>l.ground&&l.power&&l.signal));
 for(let ch=0;ch<6;ch++)for(const part of ['female','male','ground','power','signal']){
  let rail=power;
  if(part==='ground'||part==='power'){const t=h.bleArmHarnessTerminal(ch,part);assert.throws(()=>h.bleArmHarnessMove(initial,rail,ch,part,12),/Open/);rail=p.bleArmPowerLever(rail,t.bank,t.port,1);}
  const moved=h.bleArmHarnessMove(initial,rail,ch,part,12),out=h.bleArmHarnessLeads(moved,rail);
  assert(h.bleArmHarnessLeads(initial,power).every(l=>l.ground&&l.power&&l.signal),'input mutated');
  out.forEach((l,i)=>{for(const r of h.bleArmHarnessRows)assert.equal(l[r.id],i!==ch||!['female','male',r.id].includes(part));});
  assert.throws(()=>h.bleArmHarnessMove(initial,rail,ch,part,12,true),/off/);
 }
});
test('servo splice levers cannot close on withdrawn wire; other physical guards remain active',()=>{
 let s=h.bleArmHarnessInitial(),power=p.bleArmPowerInitial();
 for(let ch=0;ch<6;ch++)for(const row of ['ground','power']){
  const t=h.bleArmHarnessTerminal(ch,row);
  power=h.bleArmHarnessLever(s,power,t.bank,t.port,1);
  s=h.bleArmHarnessMove(s,power,ch,row,6);
  assert.throws(()=>h.bleArmHarnessLever(s,power,t.bank,t.port,0),/Seat/);
  s=h.bleArmHarnessMove(s,power,ch,row,0);
  power=h.bleArmHarnessLever(s,power,t.bank,t.port,0);
 }
 assert.throws(()=>h.bleArmHarnessLever(s,power,0,0,1,true),/off/);
 power=p.bleArmPowerLever(power,0,0,1);power=p.bleArmPowerFitEnd(power,'positive-feed',1,12);
 assert.throws(()=>h.bleArmHarnessLever(s,power,0,0,0),/Seat/);
});
test('factory wires preserve their own cut length and meet actual relief/connector axes',()=>{
 for(let ch=0;ch<6;ch++)for(const [r,row] of h.bleArmHarnessRows.entries())for(const u of [0,6,12]){
  const c=h.bleArmFactoryCurve(ch,row.id,u),coupler=h.bleArmCouplers[ch];
  assert(Math.abs(c.getLength()-h.bleArmFactoryWireLengths[ch][r])<.002);
  assert(c.getPoint(0).distanceTo(new Vector3(32.8,-35.4,row.row*1.05))<1e-8);
  assert(c.getPoint(1).distanceTo(new Vector3(coupler.rearX,coupler.y,coupler.z).addScaledVector(coupler.axis,-u).addScaledVector(coupler.rowAxis,row.row*2.54))<1e-8);
  assert(c.getTangent(0).x>.9999&&c.getTangent(1).dot(coupler.axis)>.9999);
 }
});
test('all connector travel APIs reject invalid values before building geometry',()=>{
 for(const value of [-1,13,NaN,Infinity]){
  assert.throws(()=>h.bleArmCouplerPoint(0,'male',value,'signal',neutral),RangeError);
  assert.throws(()=>h.bleArmHarnessEndPose(0,'power',value),RangeError);
  assert.throws(()=>h.bleArmExtensionBuilder(0,'signal',neutral,value,0),RangeError);
  assert.throws(()=>h.bleArmExtensionBuilder(0,'signal',neutral,0,value),RangeError);
 }
});
test('bench outputs use the physical servo endpoints rather than virtual branches',()=>{
 const b=require('../src/data/ble-arm-bench.ts');
 const arm=s=>{s=b.bleArmBenchPower(s,'logic',true);s=b.bleArmBenchPower(s,'servo',true);s=b.bleArmBenchConnection(s,true);return b.bleArmBenchAdvance(b.bleArmBenchSend(s,'H'),100);};
 for(let ch=0;ch<6;ch++)for(const part of ['female','male','ground','power','signal']){
  let s=b.bleArmBenchInitial();if(part==='ground'||part==='power'){const t=h.bleArmHarnessTerminal(ch,part);s=b.bleArmBenchPowerLever(s,t.bank,t.port,1);}
  s=b.bleArmBenchFitHarness(s,ch,part,12);if(part==='ground'||part==='power'){const t=h.bleArmHarnessTerminal(ch,part);assert.throws(()=>b.bleArmBenchPowerLever(s,t.bank,t.port,0),/Seat/);}
  s=arm(s);const out=b.bleArmBenchOutputs(s);assert(out.every(o=>o.headerPulseUs!==null));out.forEach((o,i)=>{if(i!==ch)assert(o.powered&&o.pulseUs!==null);else if(part==='signal')assert(o.powered&&o.pulseUs===null);else assert(!o.powered);});
  assert.throws(()=>b.bleArmBenchFitHarness(s,ch,part,0),/off/);
 }
});
test('prepared extensions reach all upstream joint-limit corner poses at both seating extremes',()=>{
 const {bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');let lower=0,upper=Infinity;
 for(let mask=0;mask<32;mask++){
  const a=cal.map((c,i)=>mask&(1<<i)?c.maxAngle:c.minAngle);
  for(let ch=0;ch<6;ch++)for(const row of h.bleArmHarnessRows)for(const [male,end]of[[0,0],[12,12],[0,12],[12,0]]){
   const make=h.bleArmExtensionBuilder(ch,row.id,a,male,end);lower=Math.max(lower,make(8).getLength());upper=Math.min(upper,make(120).getLength());
  }
 }
 assert(lower<h.bleArmExtensionLength&&upper>h.bleArmExtensionLength,JSON.stringify({lower,upper}));
 // This is a corner-pose reach check, not proof of continuous mechanical clearance.
});
test('rendered extension routes retain cut length, real plug/terminal joins and bored guide axes',()=>{
 for(let ch=0;ch<6;ch++)for(const row of h.bleArmHarnessRows)for(const [male,end] of [[0,0],[12,0],[0,12],[12,12],[6,3]]){
  const curve=h.bleArmExtensionCurve(ch,row.id,neutral,male,end);
  assert(Math.abs(curve.getLength()-h.bleArmExtensionLength)<.003,`${ch} ${row.id} ${male}/${end}: ${curve.getLength()}`);
  assert(curve.getPoint(0).distanceTo(h.bleArmCouplerPoint(ch,'male',male,row.id,neutral))<1e-7);
  assert(curve.getPoint(1).distanceTo(h.bleArmHarnessEndPose(ch,row.id,end).exit)<1e-7);
  const entry=h.bleArmHarnessEntry(ch,row.id),exit=h.bleArmHarnessExit(ch,row.id);
  for(const hole of [entry,exit])assert(curve.curves.some(c=>{const a=c.getPoint(0),b=c.getPoint(1);return Math.abs(a.x-hole.x)<1e-8&&Math.abs(b.x-hole.x)<1e-8&&Math.abs(a.z-hole.z)<1e-8&&Math.abs(b.z-hole.z)<1e-8&&Math.min(a.y,b.y)<=-18&&Math.max(a.y,b.y)>=-12;}),'Missing straight tabletop penetration');
 }
});
test('a missing servo endpoint holds that illustrated joint while another channel still moves',()=>{
 const b=require('../src/data/ble-arm-bench.ts');
 for(let ch=0;ch<6;ch++)for(const row of ['ground','power','signal']){
  let s=b.bleArmBenchInitial();if(row!=='signal'){const t=h.bleArmHarnessTerminal(ch,row);s=b.bleArmBenchPowerLever(s,t.bank,t.port,1);}s=b.bleArmBenchFitHarness(s,ch,row,12);
  const original=[...s.pose.angles],other=(ch+1)%6;
  s=b.bleArmBenchPower(s,'logic',true);s=b.bleArmBenchPower(s,'servo',true);s=b.bleArmBenchConnection(s,true);s=b.bleArmBenchAdvance(b.bleArmBenchSend(s,'H'),500);
  s=b.bleArmBenchAdvance(b.bleArmBenchSend(s,String.fromCharCode(97+ch).repeat(5)+String.fromCharCode(97+other).repeat(5)),1000);
  assert.equal(s.controller.current[ch],10);assert.equal(s.controller.current[other],10);
  assert.equal(s.pose.angles[ch],original[ch]);assert(Math.abs(s.pose.angles[other]-original[other])>.1);
 }
});
test('solved extensions preserve length and endpoints throughout sampled source-limit and interior poses',()=>{
 const {bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');
 for(let mask=0;mask<32;mask++){
  const a=cal.map((c,i)=>mask&(1<<i)?c.maxAngle:c.minAngle);
  for(let ch=0;ch<6;ch++)for(const row of h.bleArmHarnessRows){const curve=h.bleArmExtensionCurve(ch,row.id,a);assert(Math.abs(curve.getLength()-h.bleArmExtensionLength)<.003);assert(curve.getPoint(0).distanceTo(h.bleArmCouplerPoint(ch,'male',0,row.id,a))<1e-6);assert(curve.getPoint(1).distanceTo(h.bleArmHarnessEndPose(ch,row.id,0).exit)<1e-6);}
 }
 for(const t of [.2,.4,.6,.8]){const a=cal.map((c,i)=>c.minAngle+(c.maxAngle-c.minAngle)*(i%2?t:1-t));for(let ch=0;ch<6;ch++)for(const row of h.bleArmHarnessRows){const curve=h.bleArmExtensionCurve(ch,row.id,a,6,6);assert(Math.abs(curve.getLength()-h.bleArmExtensionLength)<.003);assert(curve.getPoint(0).distanceTo(h.bleArmCouplerPoint(ch,'male',6,row.id,a))<1e-6);}}
});
test('outward connector frames stay right handed and factory centre wires keep their nominal 320 mm cut length',()=>{
 for(let ch=0;ch<6;ch++){
  assert(Math.abs(h.bleArmCouplerLocalFrame(ch).determinant()-1)<1e-10);
  assert(Math.abs(h.bleArmFactoryWireLengths[ch][1]-h.bleArmFactoryLength)<.05);
  const c=h.bleArmCouplers[ch];assert(Math.abs(c.axis.dot(c.rowAxis))<1e-10);assert(Math.abs(c.axis.dot(c.up))<1e-10);
 }
});
test('moving retainers constrain each conductor through its own bore without sharing row paths',()=>{
 const {bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');
 for(const r of h.bleArmMovingRetainers)for(const angles of [neutral,cal.map(c=>c.minAngle),cal.map(c=>c.maxAngle)])for(const row of h.bleArmHarnessRows)for(const male of[0,6,12]){
  const world=h.bleArmServoFrames(angles)[r.channel].clone().multiply(h.bleArmRetainerLocalFrame(r.channel)),inverse=world.clone().invert(),route=h.bleArmExtensionBuilder(r.channel,row.id,angles,male,0)(40).curves[0],segments=route.curves;
  assert.equal(segments.length,3);assert(segments[0].getPoint(0).distanceTo(h.bleArmCouplerPoint(r.channel,'male',male,row.id,angles))<1e-7);
  const pose=h.bleArmRetainerPose(r.channel,row.id,angles);assert(segments[0].getPoint(1).distanceTo(pose.before)<1e-7);assert(segments[1].getPoint(0).distanceTo(pose.before)<1e-7);assert(segments[1].getPoint(1).distanceTo(pose.after)<1e-7);assert(segments[2].getPoint(0).distanceTo(pose.after)<1e-7);
  for(const t of[0,.25,.5,.75,1]){const p=segments[1].getPoint(t).applyMatrix4(inverse);assert(Math.abs(p.x-(-6+12*t))<1e-7);assert(Math.abs(p.y)<1e-7);assert(Math.abs(p.z-row.row*2.54)<1e-7);}
 }
 for(const ch of[-1,6,NaN])assert.throws(()=>h.bleArmRetainerPose(ch,'power',neutral),RangeError);
 assert.throws(()=>h.bleArmRetainerLocalFrame(0),RangeError);
});
