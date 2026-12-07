import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const {MotionPickRuntime}=require('../src/data/motion-pick-runtime.ts');
const {motionPickBoot,motionPadSample,motionRawForAngles}=require('../src/data/motion-pick-controller.ts');
const input=(gripper=false)=>({pad:motionPadSample(motionRawForAngles(25,0),{enable:true,costUs:400}),gripper,echoUs:1160,echoCostUs:1160});

test('outputs wait for bus and sonar response, then apply before the source delay ends',()=>{
 const runtime=new MotionPickRuntime(),start=runtime.state.nowUs;
 assert.deepEqual(runtime.advance(start+1569,()=>input()),[]);
 assert.equal(runtime.state.left,0);
 const events=runtime.advance(start+1570,()=>input());
 assert.equal(events.length,1);assert.equal(events[0].atUs,start+1570);
 assert.equal(runtime.state.left,1);
 assert.equal(runtime.state.nowUs,start+19570);
 assert.equal(runtime.advance(start+19569,()=>input()).length,0);
});

test('fine and coarse render frames execute the same loop starts, writes and servo requests',()=>{
 const run=frames=>{const r=new MotionPickRuntime(),starts=[],events=[];
   const end=r.state.nowUs+2000000;
   for(let t=r.state.nowUs;t<end;t+=frames)events.push(...r.advance(t,(at)=>{starts.push(at);return input(true);}));
   events.push(...r.advance(end,at=>{starts.push(at);return input(true);}));
   return {state:r.state,starts,events};};
 assert.deepEqual(run(1000),run(123457));
});

test('input changes during pulseIn are sampled at the next loop, preserving previous drive meanwhile',()=>{
 const r=new MotionPickRuntime(),start=r.state.nowUs;
 const read=at=>({...input(),pad:motionPadSample(motionRawForAngles(25,0),{enable:at<start+5000,costUs:400})});
 r.advance(start+1570,read);assert.equal(r.state.left,1);
 r.advance(start+19570,read);assert.equal(r.state.left,1);
 r.advance(start+19970,read);assert.equal(r.state.left,0);
});

test('new-write events do not replay on repeated frames and backwards time is rejected',()=>{
 const r=new MotionPickRuntime(motionPickBoot());const at=r.state.nowUs+5000;
 assert.equal(r.advance(at,()=>input()).length,1);
 assert.equal(r.advance(at,()=>input()).length,0);
 assert.throws(()=>r.advance(at-1,()=>input()),RangeError);
});
