import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const {LineCurve3,Vector3}=require('three'),{clearSlackCurve}=require('../src/data/ble-arm-slack-clearance.ts');
test('unobstructed slack preserves the exact authored curve',()=>{
 const base=new LineCurve3(new Vector3(0,20,0),new Vector3(150,20,0));
 const result=clearSlackCurve(base,[{a:new Vector3(70,100,-20),b:new Vector3(70,100,20),clearance:7}]);
 assert.equal(result.curve,base);assert.equal(result.active,false);assert.equal(result.maximumShift,0);
});
test('interpolated slack clears a crossing loom while keeping both approaches fixed',()=>{
 const base=new LineCurve3(new Vector3(0,20,0),new Vector3(150,20,0)),a=new Vector3(75,20,-30),b=new Vector3(75,20,30),result=clearSlackCurve(base,[{a,b,clearance:7}]);
 assert(result.active);assert(result.maximumShift>7);
 for(const t of[0,1]){assert(result.curve.getPoint(t).distanceTo(base.getPoint(t))<1e-8);assert(result.curve.getTangent(t).distanceTo(base.getTangent(t))<1e-8);}
 for(const p of result.curve.getPoints(2000)){const z=Math.max(a.z,Math.min(b.z,p.z));assert(p.distanceTo(new Vector3(75,20,z))>=6.95,'rendered interpolation penetrates the protected loom');}
});
test('roll/gripper regression checks complete interpolated wire routes at grid pose 194',()=>{
 const {check}=require('../scripts/check-ble-arm-extension-clearance.cjs'),{bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');
 const angles=cal.map((c,i)=>i<5?c.minAngle+(c.maxAngle-c.minAngle)*(Math.floor(194/3**i)%3)/2:c.minAngle);
 const result=check(angles);assert.deepEqual(result.fail,[]);assert(result.min>=1.05);
});
test('pitch support detour clears the neutral factory loom and moving extensions',()=>{
 const {check}=require('../scripts/check-ble-arm-support-clearance.cjs');
 const result=check([0,-.3,-.7,.35,0,.25]);
 assert.deepEqual(result.fail,[]);assert(result.min>=1.65);
});
test('all-channel routes clear the known support crossings without moving their plug exits',()=>{
 const {check}=require('../scripts/check-ble-arm-support-clearance.cjs'),h=require('../src/data/ble-arm-harness.ts'),{bleArmCalibration:cal}=require('../src/data/ble-arm-bench.ts');
 for(const pose of[0,51,54,78,132]){
  const angles=cal.map((c,i)=>i<5?c.minAngle+(c.maxAngle-c.minAngle)*(Math.floor(pose/3**i)%3)/2:c.minAngle);
  assert.deepEqual(check(angles).fail,[],`support crossing at pose ${pose}`);
  for(let ch=0;ch<6;ch++)for(const row of h.bleArmHarnessRows){const path=h.bleArmExtensionBuilder(ch,row.id,angles,0,0)(40);assert(path.getPoint(0).distanceTo(h.bleArmCouplerPoint(ch,'male',0,row.id,angles))<1e-6);}
 }
});
test('routing caches survive eviction and match isolated computations for neighboring plug states',()=>{
 const modulePath=require.resolve('../src/data/ble-arm-harness.ts'),h=require(modulePath),neutral=[0,-.3,-.7,.35,0,.25];
 const sample=(api,fit)=>api.bleArmExtensionCurve(5,'ground',neutral,fit.male[5],0,fit).getSpacedPoints(36).map(p=>p.toArray());
 const initial=h.bleArmHarnessInitial(),expected=sample(h,initial);
 for(let i=1;i<=20;i++)h.bleArmExtensionCurve(5,'ground',[i*.001,-.3,-.7,.35,0,.25]);
 assert.deepEqual(sample(h,initial),expected,'eviction changed the recomputed route');
 for(const [part,ch,travel]of[['female',3,6],['male',2,12],['female',4,12]]){
  const fit=h.bleArmHarnessInitial();fit[part][ch]=travel;
  const cached=sample(h,fit);delete require.cache[modulePath];const isolated=sample(require(modulePath),fit);
  assert.deepEqual(cached,isolated,`${part} ${ch} reused stale neighboring geometry`);
 }
});
