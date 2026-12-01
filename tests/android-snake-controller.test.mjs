import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const c=require('../src/data/android-snake-controller.ts');
test('actual sketch and simulator agree on UART, slew, wave, burst expiry and late loop calls',()=>{
 const scenarios=[];
 for(const received of ['W','L','R','S','?wLRW','W?S'])scenarios.push(Array.from({length:230},(_,i)=>({now:i*20,received:i===0?received:''})));
 scenarios.push([{now:0,received:'L'},{now:19},{now:20},{now:2000},{now:3999},{now:4000},{now:4020},{now:4040},{now:4041,received:'RW'},{now:4060},{now:9000}]);
 let seed=173,now=0;const rows=[];for(let i=0;i<6000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;now+=[0,1,19,20,21,250,4000][seed%7];rows.push({now,received:['','W','L','R','S','?','WL','xS'][seed>>>8&7]});}scenarios.push(rows);
 const actual=require('../scripts/check-android-snake-sketch.cjs')(scenarios);
 scenarios.forEach((rows,k)=>{let state=c.snakeControllerInitial();rows.forEach((row,i)=>{state=c.snakeControllerLoop(state,row.now,row.received);assert.deepEqual(state,actual[k][i],`scenario ${k}, loop ${i}`);});});
});
test('a delayed loop makes one bounded write, and neutral return also slews',()=>{
 let state=c.snakeControllerLoop(c.snakeControllerInitial(),20,'L');assert.deepEqual(state.angles,[92,92,92]);
 state=c.snakeControllerLoop(state,2000);assert.deepEqual(state.angles,[94,94,94]);
 state=c.snakeControllerLoop(state,4000);assert.equal(state.mode,'L');
 state=c.snakeControllerLoop(state,4020);assert.equal(state.mode,'S');assert.deepEqual(state.angles,[94,94,94]);
});
test('uint32 rollover preserves command lifetime and write cadence',()=>{
 let state={...c.snakeControllerInitial(),commandAt:0xfffffff0,updatedAt:0xfffffff0,mode:'L'};
 state=c.snakeControllerLoop(state,3);assert.deepEqual(state.angles,[90,90,90]);
 state=c.snakeControllerLoop(state,4);assert.deepEqual(state.angles,[92,92,92]);
 state=c.snakeControllerLoop(state,3984);assert.equal(state.mode,'S');
 for(const time of [-1,1.5,NaN,Infinity,0x100000000])assert.throws(()=>c.snakeControllerLoop(state,time),RangeError);
});
