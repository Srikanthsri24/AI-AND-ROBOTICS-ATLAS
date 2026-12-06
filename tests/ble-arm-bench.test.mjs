import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const b=require('../src/data/ble-arm-bench.ts');
function ready(){let s=b.bleArmBenchPower(b.bleArmBenchInitial(),'logic',true);s=b.bleArmBenchPower(s,'servo',true);return b.bleArmBenchConnection(s,true);}
test('real FULL OFF startup needs H before delivered PWM can move the detailed arm',()=>{
 let s=ready();assert(b.bleArmBenchOutputs(s).every(o=>o.pulseUs===null));s=b.bleArmBenchSend(s,'a');s=b.bleArmBenchAdvance(s,100);assert(!s.controller.armed);s=b.bleArmBenchSend(s,'H');s=b.bleArmBenchAdvance(s,100);assert(b.bleArmBenchOutputs(s).every(o=>Math.abs(o.pulseUs-1498.16)<1e-8));
 const neutral=[...s.pose.angles];s=b.bleArmBenchSend(s,'aaaaaaaaaa');s=b.bleArmBenchAdvance(s,1000);assert.equal(s.controller.current[0],20);assert(s.pose.angles[0]>neutral[0]+.25);s.pose.angles.slice(1).forEach((a,i)=>assert(Math.abs(a-neutral[i+1])<1e-12));
});
test('phone loss does not invent a stop; S discards pending travel but servo power remains independent',()=>{
 let s=b.bleArmBenchAdvance(b.bleArmBenchSend(ready(),'Haaaaaaaaaaaaaaa'),50);const at=s.controller.current[0];s=b.bleArmBenchConnection(s,false);s=b.bleArmBenchAdvance(s,1200);assert(s.controller.current[0]>at);assert.equal(s.controller.current[0],30);
 s=b.bleArmBenchConnection(s,true);s=b.bleArmBenchAdvance(b.bleArmBenchSend(s,'AAAAA'),50);s=b.bleArmBenchAdvance(b.bleArmBenchSend(s,'S'),5);const hold=s.controller.current[0];s=b.bleArmBenchAdvance(s,500);assert.equal(s.controller.current[0],hold);assert(s.servo&&s.logic);
});
test('separate actuator loss holds only the visual pose; delivered registers and MCU continue, then re-power tracks',()=>{
 let s=b.bleArmBenchAdvance(b.bleArmBenchSend(ready(),'H'),200);s=b.bleArmBenchPower(s,'servo',false);const held=[...s.pose.angles];s=b.bleArmBenchAdvance(b.bleArmBenchSend(s,'bbbbbbbbbb'),1000);assert.equal(s.controller.current[1],20);assert.deepEqual(s.pose.angles,held);assert(s.driver.ticks[1]>s.driver.ticks[0]);s=b.bleArmBenchPower(s,'servo',true);s=b.bleArmBenchAdvance(s,50);assert(s.pose.angles[1]>held[1]&&s.pose.angles[1]<s.pose.targets[1]);
 s=b.bleArmBenchPower(s,'logic',false);assert(!s.connected);assert.equal(s.queue.length,0);assert(b.bleArmBenchOutputs(s).every(o=>o.pulseUs===null));s=b.bleArmBenchPower(s,'logic',true);assert(!s.controller.armed);assert(b.bleArmBenchOutputs(s).every(o=>o.pulseUs===null));
});
test('a failed boot remains halted after the board returns; a reboot and new H are required',()=>{
 let s=b.bleArmBenchPower({...b.bleArmBenchInitial(),driverFound:false},'logic',true);s=b.bleArmBenchConnection(s,true);s=b.bleArmBenchSend(s,'H');s=b.bleArmBenchAdvance({...s,driverFound:true},100);assert(s.controller.halted);assert.equal(s.queue.length,1);s=b.bleArmBenchPower(s,'logic',false);s=b.bleArmBenchPower(s,'logic',true);assert(!s.controller.halted&&!s.controller.armed);assert.throws(()=>b.bleArmBenchSend(s,'H'));
});
test('settled visual channels hold exact targets while the gripper alone moves',()=>{
 let s=b.bleArmBenchAdvance(b.bleArmBenchSend(ready(),'H'),1000);
 assert(s.pose.status.every(status=>status==='settled'));
 assert.deepEqual(s.pose.angles,s.pose.targets);
 const other=s.pose.angles.slice(0,5),ticks=s.driver.ticks.slice(0,5);
 s=b.bleArmBenchAdvance(b.bleArmBenchSend(s,'ffffffffff'),1500);
 assert.equal(s.controller.current[5],20);assert.deepEqual(s.pose.angles.slice(0,5),other);assert.deepEqual(s.driver.ticks.slice(0,5),ticks);
 assert(s.pose.status.every(status=>status==='settled'));const settled=[...s.pose.angles];
 s=b.bleArmBenchAdvance(s,1000);assert.deepEqual(s.pose.angles,settled);assert.deepEqual(s.pose.angles,s.pose.targets);
});
