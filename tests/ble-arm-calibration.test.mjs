import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const c=require('../src/data/ble-arm-calibration.ts'),b=require('../src/data/ble-arm-bench.ts'),a=require('../src/data/rover-arm-assembly.ts');
function powered(ch=0){let s=c.bleArmServiceInitial(ch);s=c.bleArmServicePower(s,'logic',true);s=c.bleArmServicePower(s,'servo',true);return c.bleArmServiceConnect(s,true);}
function check(s,name){s=c.bleArmServiceCommand(s,name);s=c.bleArmServiceAdvance(s,1500);return c.bleArmServiceObserve(s,name);}
function complete(ch=0){let s=powered(ch);for(const name of c.bleArmCalibrationChecks)s=check(s,name);return s;}
function off(s){s=c.bleArmServicePower(s,'servo',false);return c.bleArmServicePower(s,'logic',false);}
test('service jig starts unpowered with no calibration or completed assembly evidence',()=>{
 for(let ch=0;ch<6;ch++){const s=c.bleArmServiceInitial(ch);assert.equal(s.channel,ch);assert(!s.bench.host&&!s.bench.servo);assert.deepEqual(s.observed,[]);assert(!s.recorded);assert.throws(()=>c.bleArmServiceRecord(s,a.raArmAssemblyInitial()),/Observe/);}
 for(const ch of[-1,6,NaN,1.1])assert.throws(()=>c.bleArmServiceInitial(ch),RangeError);
});
test('only the selected unloaded channel receives a real output',()=>{
 for(let ch=0;ch<6;ch++){let s=c.bleArmServiceCommand(powered(ch),'neutral');s=c.bleArmServiceAdvance(s,1500);const outputs=b.bleArmBenchOutputs(s.bench);outputs.forEach((o,i)=>assert.equal(o.pulseUs!==null,i===ch));}
});
test('all six channels use H and their own lowercase/uppercase source jog commands',()=>{
 for(let ch=0;ch<6;ch++){const s=complete(ch);assert.deepEqual(s.observed.map(o=>o.check),['neutral','jog','return']);assert.deepEqual(s.observed.map(o=>o.units),[0,2,0]);assert.equal(s.observed[0].pulseUs,s.observed[2].pulseUs);assert(s.observed[1].pulseUs>s.observed[0].pulseUs);assert(s.observed[1].angle>s.observed[0].angle);assert.equal(s.observed[0].angle,s.observed[2].angle);assert.equal(s.bench.controller.current[ch],0);}
});
test('power order, channel changes and pending requests are guarded',()=>{
 const initial=c.bleArmServiceInitial();assert.throws(()=>c.bleArmServicePower(initial,'servo',true),/USB/);assert.throws(()=>c.bleArmServiceCommand(initial,'neutral'),/Power/);
 const s=powered();assert.throws(()=>c.bleArmServiceSelect(s,1),/off/);assert.throws(()=>c.bleArmServicePower(s,'logic',false),/servo supply/);assert.throws(()=>c.bleArmServiceCommand(s,'jog'),/order/);
 const queued=c.bleArmServiceCommand(s,'neutral');assert.throws(()=>c.bleArmServiceCommand(queued,'neutral'),/Wait/);assert.throws(()=>c.bleArmServiceObserve(queued,'neutral'),/settle/);
});
test('observations require actual delivered pulse, settled pose and single-servo isolation',()=>{
 let s=check(powered(),'neutral');assert.throws(()=>c.bleArmServiceObserve(s,'neutral'),/order/);assert.throws(()=>c.bleArmServiceCommand(s,'return'),/order/);
 s=c.bleArmServiceCommand(s,'jog');assert.throws(()=>c.bleArmServiceObserve(s,'jog'),/settle/);s=c.bleArmServiceAdvance(s,1500);
 const broken={...s,bench:{...s.bench,harness:{...s.bench.harness,male:s.bench.harness.male.map((v,i)=>i===0?12:v)}}};assert.throws(()=>c.bleArmServiceObserve(broken,'jog'),/settle/);
 assert.equal(c.bleArmServiceObserve(s,'jog').observed.length,2);
});
test('recording requires all three observations, both sources off and an unloaded horn',()=>{
 const completeState=complete();assert.throws(()=>c.bleArmServiceRecord(completeState,a.raArmAssemblyInitial()),/off/);assert.throws(()=>c.bleArmServiceSelect(off(completeState),1),/Record/);
 const s=off(completeState),initial=a.raArmAssemblyInitial(),recorded=c.bleArmServiceRecord(s,initial);assert.deepEqual(initial.calibrated,[]);assert.equal(recorded.assembly.calibrated.length,1);assert.deepEqual(recorded.assembly.completed,[]);assert(recorded.service.recorded);
 assert.throws(()=>c.bleArmServiceRecord(recorded.service,recorded.assembly),/already/);assert.throws(()=>c.bleArmServiceRecord(s,{...initial,completed:['base-horn']}),/before fitting/);
 assert.equal(c.bleArmServiceSelect(recorded.service,1).channel,1);
});
test('a new power cycle clears stale observations and six results remain separate from mechanical completion',()=>{
 let s=check(powered(),'neutral');s=c.bleArmServicePower(s,'servo',false);s=c.bleArmServicePower(s,'servo',true);assert.deepEqual(s.observed,[]);assert.equal(s.requested,null);
 let assembly=a.raArmAssemblyInitial();for(let ch=0;ch<6;ch++)assembly=c.bleArmServiceRecord(off(complete(ch)),assembly).assembly;
 assert.equal(assembly.calibrated.length,6);assert.deepEqual(assembly.completed,[]);assert.equal(assembly.active,null);
});
test('a verified unloaded result unlocks the real horn fitting without skipping preceding hardware',()=>{
 let assembly=a.raArmAssemblyInitial();const power={usb:false,servoSupply:false};
 const hornIndex=a.raArmMechanicalFits.findIndex(f=>f.id==='base-horn');
 for(const fit of a.raArmMechanicalFits.slice(0,hornIndex)){assembly=a.raArmAssemblyStart(assembly,fit.id,power);assembly=a.raArmAssemblyAdvance(assembly,1000);}
 assert.throws(()=>a.raArmAssemblyStart(assembly,'base-horn',power),/calibration/);
 assembly=c.bleArmServiceRecord(off(complete(0)),assembly).assembly;
 assembly=a.raArmAssemblyStart(assembly,'base-horn',power);assembly=a.raArmAssemblyAdvance(assembly,400);
 const part=a.raArmAssemblyPart(assembly,'ra-arm-base-servo-horn');assert(part.visible);assert(Math.abs(part.progress-.4)<1e-10);assert(!assembly.completed.includes('base-horn'));
 assembly=a.raArmAssemblyAdvance(assembly,600);assert(assembly.completed.includes('base-horn'));assert.equal(assembly.active,null);
});
test('a service jig with another connected servo or failed driver cannot supply calibration evidence',()=>{
 let wrong=powered();const full=b.bleArmBenchInitial();wrong={...wrong,bench:{...wrong.bench,harness:full.harness,power:full.power}};
 wrong=c.bleArmServiceCommand(wrong,'neutral');wrong=c.bleArmServiceAdvance(wrong,1500);assert.throws(()=>c.bleArmServiceObserve(wrong,'neutral'),/Only the selected/);assert.deepEqual(wrong.observed,[]);
 let failed=c.bleArmServiceInitial();failed={...failed,bench:{...failed.bench,driverFound:false}};failed=c.bleArmServicePower(failed,'logic',true);failed=c.bleArmServicePower(failed,'servo',true);failed=c.bleArmServiceConnect(failed,true);failed=c.bleArmServiceCommand(failed,'neutral');failed=c.bleArmServiceAdvance(failed,1500);
 assert(failed.bench.controller.halted);assert.throws(()=>c.bleArmServiceObserve(failed,'neutral'),/settle/);assert.deepEqual(failed.observed,[]);
});
