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
  assert(c.getPoint(1).distanceTo(new Vector3(coupler.rearX-u,coupler.y,coupler.z+row.row*2.54))<1e-8);
  assert(c.getTangent(0).x>.9999&&c.getTangent(1).x>.9999);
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
