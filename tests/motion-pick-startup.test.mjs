import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {MotionPickStartup}=require('../src/data/motion-pick-startup.ts'),C=require('../src/data/motion-pick-controller.ts');
const sample=(p=0,patch={})=>C.motionPadSample(C.motionRawForAngles(p,0),patch);
test('24 samples are requested over actual startup time, READY only after final20ms',()=>{
 const boot=new MotionPickStartup(),requests=[];const read=at=>{requests.push(at);return sample();};
 assert.deepEqual(boot.advance(149999,read),[]);assert.equal(requests.length,0);
 boot.advance(150000,read);assert.equal(boot.accepted,1);assert.equal(boot.result,null);
 boot.advance(629999,read);assert.equal(requests.length,24);assert.equal(boot.result,null);
 const events=boot.advance(630000,read);assert.equal(events.at(-1).kind,'complete');assert(boot.result.calibrated);assert.equal(boot.result.nowUs,630000);
 assert.deepEqual(requests,Array.from({length:24},(_,i)=>150000+i*20000));
});
test('moving or pressing Enable during calibration fails at that sampled instant',()=>{
 for(const fault of['enable','level','sample']){
  const boot=new MotionPickStartup();boot.advance(1000000,at=>at>=250000?sample(fault==='level'?11:0,{enable:fault==='enable',bytes:fault==='sample'?0:6,costUs:400}):sample());
  assert.equal(boot.result.bootFailure,fault);assert.equal(boot.accepted,5);assert.equal(boot.result.nowUs,250000+(fault==='enable'?0:400));
 }
});
test('supplied bus costs move sample requests, coarse frames preserve every read',()=>{
 const run=dt=>{const b=new MotionPickStartup(),requests=[],events=[];for(let t=0;t<=1000000;t+=dt)events.push(...b.advance(t,at=>{requests.push(at);return sample(2,{costUs:400});}));events.push(...b.advance(1000000,at=>{requests.push(at);return sample(2,{costUs:400});}));return{requests,events,result:b.result};};
 const fine=run(1000),coarse=run(123457);assert.deepEqual(fine,coarse);assert.equal(fine.result.nowUs,639600);assert.equal(fine.requests[1]-fine.requests[0],20400);
});
test('a shaky but individually level pad fails the final span check, failed wake reads no samples',()=>{
 const b=new MotionPickStartup();let n=0;b.advance(700000,()=>sample(n++%2?3:-3));assert.equal(b.result.bootFailure,'unstable');assert.equal(b.accepted,24);
 const w=new MotionPickStartup({wakeAck:false,wakeCostUs:300});w.advance(300,()=>{throw Error('unexpected sample');});assert.equal(w.result.bootFailure,'wake');assert.equal(w.result.nowUs,300);
});
test('retained samples are snapshots and time cannot run backwards',()=>{
 const s=sample(2),b=new MotionPickStartup();b.advance(150000,()=>s);s.raw[0]=10000;assert.notEqual(b.samples[0].raw[0],s.raw[0]);assert.throws(()=>b.advance(149999,()=>s),RangeError);
});
