import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const f=require('../src/data/android-snake-foundation.ts');
test('physical parts are introduced once, after their supports, with wiring held for a later phase',()=>{
 const ids=new Set(),actors=new Set();for(const step of f.snakeFoundationSteps){assert.ok(!ids.has(step.id));step.after.forEach(id=>assert.ok(ids.has(id),`${step.id} needs ${id}`));ids.add(step.id);for(const actor of step.actors){assert.ok(!actors.has(actor.name),actor.name);actors.add(actor.name);assert.ok(actor.lift>0);}}
 assert.equal(f.snakeFoundationSteps.length,34);f.snakeFoundationHiddenNames.forEach(name=>assert.ok(!actors.has(name),name));
 for(let i=0;i<3;i++){assert.ok(f.snakeFoundationSteps.find(s=>s.id===`servo-${i}`).actors.some(a=>a.name===`snake-part:factory-${i}-signal`));assert.ok(f.snakeFoundationSteps.find(s=>s.id===`horn-${i}`).requiresCentered);}
});
test('placement starts staged, lowers monotonically, lands exactly and reverses without drift',()=>{
 for(let index=0;index<f.snakeFoundationSteps.length;index++)for(const actor of f.snakeFoundationSteps[index].actors){let previous=actor.lift;for(let n=0;n<=100;n++){const pose=f.snakeFoundationPose(index+n/100,index,actor.lift);assert.ok(pose.visible);assert.ok(pose.height<=previous+1e-10);previous=pose.height;}assert.equal(previous,0);assert.equal(f.snakeFoundationPose(index,index,actor.lift).height,actor.lift);assert.equal(f.snakeFoundationPose(index+.5,index,actor.lift).height,actor.lift/2);if(index)assert.equal(f.snakeFoundationPose(index-1,index,actor.lift).visible,false);}
});
test('invalid inspection cursors fail explicitly',()=>{for(const cursor of [-1,NaN,Infinity,35])assert.throws(()=>f.snakeFoundationPose(cursor,0,20),RangeError);assert.throws(()=>f.snakeFoundationPose(0,34,20),RangeError);});

test('a late Pause stays stopped after completion, while Play and resume remain idempotent',()=>{
 const done={cursor:12,playing:false,target:12};assert.deepEqual(f.snakeFoundationPlayback(done,'pause'),done);
 const play=f.snakeFoundationPlayback(done,'play');assert.equal(play.target,13);assert.equal(play.playing,true);assert.deepEqual(f.snakeFoundationPlayback(play,'play'),play);
 const paused=f.snakeFoundationPlayback({...play,cursor:12.4},'pause');assert.equal(paused.playing,false);assert.equal(paused.cursor,12.4);assert.equal(f.snakeFoundationPlayback(paused,'play').target,13);
 assert.equal(f.snakeFoundationPlayback({cursor:34,target:34,playing:false},'play').playing,false);
});
