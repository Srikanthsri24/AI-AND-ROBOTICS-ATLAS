import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);const d=require('../src/data/fingerprint-locker-controller.ts'),host=require('../scripts/check-fingerprint-locker-sketch.cjs'),match={image:'ok',converted:true,found:true,id:1},none={...match,image:'none'};
test('downloaded sketch agrees on every loop across scan replies, delayed decisions, door states and uint32 wrap',()=>{
 for(const initial of[{doorOpen:false,ready:true},{doorOpen:true,ready:true},{doorOpen:true,ready:false}]){
  let seed=815,now=0;const rows=[];for(let i=0;i<2500;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;now=(now+[1,119,120,121,4999,5000,5001][seed%7])>>>0;rows.push({now,doorOpen:!!(seed&16),scan:{image:['none','error','ok'][seed%3],converted:!!(seed&32),found:!!(seed&64),id:seed%4,scanMs:seed%1001,doorOpenAtDecision:!!(seed&128)}});}rows.push({now:0xfffffff0,doorOpen:false,scan:none},{now:0x80,doorOpen:false,scan:match},{now:0x1410,doorOpen:false,scan:match});
  const actual=host(initial,rows);let s=d.fingerprintLockerSetup(initial.doorOpen,initial.ready);assert.equal(actual.angle,s.angle);assert.deepEqual(actual.setup,s.lines);
  rows.forEach((row,i)=>{const before=s.lines.length;s=d.fingerprintLockerLoop(s,row.now,row.doorOpen,row.scan);assert.deepEqual(actual.rows[i].state,[+s.ready,+s.waitingForRemoval,+s.released,+s.opened,s.releasedAt,s.nextScanAt,s.angle],`loop ${i}`);assert.deepEqual(actual.rows[i].lines,s.lines.slice(before),`serial ${i}`);});
 }
});
test('only ID 1 releases; conversion/search failures require finger removal before retry',()=>{
 for(const bad of[{...match,id:2},{...match,converted:false},{...match,found:false}]){let s=d.fingerprintLockerSetup(false,true);s=d.fingerprintLockerLoop(s,120,false,bad);assert.equal(s.released,false);assert.equal(s.waitingForRemoval,true);s=d.fingerprintLockerLoop(s,240,false,match);assert.equal(s.released,false);s=d.fingerprintLockerLoop(s,360,false,none);s=d.fingerprintLockerLoop(s,480,false,match);assert.equal(s.released,true);assert.equal(s.angle,85);}
});
test('opening retains release beyond five seconds; closing relocks and a held finger cannot reopen',()=>{
 let s=d.fingerprintLockerSetup(false,true);s=d.fingerprintLockerLoop(s,120,false,match);s=d.fingerprintLockerLoop(s,300,true,match);s=d.fingerprintLockerLoop(s,9000,true,match);assert.equal(s.released,true);assert.equal(d.fingerprintLockerRemaining(s,9000),null);s=d.fingerprintLockerLoop(s,9100,false,match);assert.equal(s.angle,20);assert.equal(s.released,false);assert.equal(s.lines.at(-1),'Locked');s=d.fingerprintLockerLoop(s,9300,false,none);s=d.fingerprintLockerLoop(s,9500,false,match);assert.equal(s.released,true);
});
test('release timer starts after scan latency and opening during the scan denies release',()=>{
 let s=d.fingerprintLockerSetup(false,true);s=d.fingerprintLockerLoop(s,120,false,{...match,scanMs:900});assert.equal(s.releasedAt,1020);assert.equal(d.fingerprintLockerRemaining(s,6019),1);s=d.fingerprintLockerLoop(s,6020,false,match);assert.equal(s.released,false);
 s=d.fingerprintLockerSetup(false,true);s=d.fingerprintLockerLoop(s,120,false,{...match,doorOpenAtDecision:true});assert.equal(s.released,false);assert.match(s.lines.at(-1),/Access denied/);
});
