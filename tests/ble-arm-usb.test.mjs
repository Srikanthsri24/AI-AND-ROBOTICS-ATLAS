import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const u=require('../src/data/ble-arm-usb.ts'),b=require('../src/data/ble-arm-bench.ts');
test('USB ends preserve prepared cable length, real housing exits and exact socket-axis tangents',()=>{
 for(let a=0;a<=12;a+=2)for(let c=0;c<=12;c+=2){const fit=[a,c],p=u.bleArmUsbPose(fit),curve=u.bleArmUsbCurve(fit);assert(Math.abs(curve.getLength()-u.bleArmUsbLength)<1e-4);assert(curve.getPoint(0).distanceTo(p.start)<1e-9);assert(curve.getPoint(1).distanceTo(p.end)<1e-9);assert(curve.getTangent(0).x<-.99999);assert(curve.getTangent(1).x<-.99999);}
 const p=u.bleArmUsbPose([0,0]);assert.deepEqual(u.bleArmUsbPose([12,0]).host,p.host);assert.deepEqual(u.bleArmUsbPose([0,12]).uno,p.uno);
 assert.throws(()=>u.bleArmUsbFitEnd([0,0],0,13));assert.throws(()=>u.bleArmUsbFitEnd([0,0],1,NaN));
});
test('either physical USB end gates logic, radio and source boot; host switch is distinct from board power',()=>{
 for(const end of[0,1]){
  let s=b.bleArmBenchFitUsb(b.bleArmBenchInitial(),end,12);s=b.bleArmBenchPower(s,'logic',true);assert(s.host);assert(!s.logic);assert(!b.bleArmRadioPowered(s));assert.throws(()=>b.bleArmBenchConnection(s,true));assert.throws(()=>b.bleArmBenchFitUsb(s,end,0));assert.throws(()=>b.bleArmBenchFitEnd(s,'sda',0,12));
  s=b.bleArmBenchPower(s,'logic',false);s=b.bleArmBenchFitUsb(s,end,0);s=b.bleArmBenchPower(s,'logic',true);assert(s.logic&&!s.controller.armed&&!s.controller.halted);assert(b.bleArmBenchOutputs(s).every(o=>o.pulseUs===null));s=b.bleArmBenchConnection(s,true);s=b.bleArmBenchAdvance(b.bleArmBenchSend(s,'H'),100);assert(s.controller.armed);
 }
 let s=b.bleArmBenchPower(b.bleArmBenchInitial(),'servo',true);assert.throws(()=>b.bleArmBenchFitUsb(s,0,12));
});
