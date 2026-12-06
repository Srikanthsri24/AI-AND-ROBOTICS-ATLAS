import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const c=require('../src/data/ble-arm-controller.ts'),host=require('../scripts/check-ble-arm-sketch.cjs');
test('retained sketch parity covers setup, UART bytes, clamps, all writes, serial CRLF hashes and uint32 rollover',()=>{
 const keys='HSabcdefABCDEFxyz\r\n',rows=[];let seed=619,now=0;
 for(let i=0;i<12000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;now=(now+1+seed%83)>>>0;rows.push({now,byte:i%7===0?null:keys.charCodeAt(seed%keys.length)});}
 assert.equal(host.compare(rows).rows,rows.length);assert.equal(host.compare(rows.slice(0,1200).map((r,i)=>({...r,now:(0xfffff500+i*19)>>>0}))).rows,1200);
 assert.equal(host.compare(rows.slice(0,100),false).state.halted,true);
});
test('startup leaves every output FULL OFF; H explicitly enables neutral and unknown bytes do not arm',()=>{
 let s=c.bleArmControllerSetup();assert.deepEqual(s.writes,Array.from({length:6},(_,channel)=>({channel,pulseUs:0})));
 for(const key of['a','F','\n']){s=c.bleArmControllerLoop(s,100,key);assert(!s.armed);assert.deepEqual(s.writes,[]);assert.equal(s.messageCount,1);}
 s=c.bleArmControllerLoop(s,100,'H');assert(s.armed);assert.deepEqual(s.writes,Array.from({length:6},(_,channel)=>({channel,pulseUs:1500})));assert.equal(s.movedAt,100);
});
test('jogs target by two source units, slews one per due loop, S holds current and H queues a return',()=>{
 let s=c.bleArmControllerLoop(c.bleArmControllerSetup(),100,'H');s=c.bleArmControllerLoop(s,101,'a');s=c.bleArmControllerLoop(s,102,'a');assert.equal(s.target[0],4);assert.equal(s.current[0],0);
 s=c.bleArmControllerLoop(s,125);assert.equal(s.current[0],1);assert.deepEqual(s.writes,[{channel:0,pulseUs:1508}]);s=c.bleArmControllerLoop(s,5000);assert.equal(s.current[0],2,'No frame catch-up');
 s=c.bleArmControllerLoop(s,5001,'S');assert.equal(s.target[0],2);assert.deepEqual(s.writes,[]);s=c.bleArmControllerLoop(s,5025,'H');assert.equal(s.target[0],0);assert.equal(s.current[0],1);assert.deepEqual(s.writes,[{channel:0,pulseUs:1508}]);
});
test('all six source limits apply independently; missing driver remains halted until reboot',()=>{
 let s=c.bleArmControllerLoop(c.bleArmControllerSetup(),0,'H'),now=0;
 for(let ch=0;ch<6;ch++)for(let n=0;n<60;n++){now+=25;s=c.bleArmControllerLoop(s,now,String.fromCharCode(97+ch));}
 assert.deepEqual(s.target,[42,25,25,30,30,24]);for(let ch=0;ch<6;ch++)for(let n=0;n<90;n++){now+=25;s=c.bleArmControllerLoop(s,now,String.fromCharCode(65+ch));}
 assert.deepEqual(s.target,[-42,-25,-25,-30,-30,0]);let failed=c.bleArmControllerSetup(false);failed=c.bleArmControllerLoop(failed,100,'H');assert(failed.halted&&!failed.armed);assert.equal(failed.received,null);assert.deepEqual(failed.writes,[]);
 assert.throws(()=>c.bleArmControllerLoop(s,-1),RangeError);assert.throws(()=>c.bleArmControllerLoop(s,0,'ab'),RangeError);
});
