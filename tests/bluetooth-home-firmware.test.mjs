import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const {homeFirmwareCommand:run}=require('../src/data/bluetooth-home-firmware.ts'),compiled=require('../scripts/check-bluetooth-home-sketch.cjs');
test('unmodified downloadable sketch agrees for every byte, all lamp states and blocked / partial reply schedules',()=>{
 const schedules=[[],[[0,Infinity]],[[0,499000]],[[0,500000]],[[0,501000]],[[2000,Infinity]],[[2000,499500]],[[2000,500042]],[[2000,501042]]];
 const cases=[];for(const room of[false,true])for(const porch of[false,true])for(let byte=0;byte<256;byte++)for(const high of schedules)cases.push({room,porch,byte,high});
 const actual=compiled(cases);assert.equal(actual.length,cases.length);cases.forEach((c,i)=>{const result=run(c,c.byte,c.high);assert.deepEqual(actual[i],{outputs:result.outputs,elapsedUs:result.elapsedUs,received:result.received},JSON.stringify(c));});
});
test('physical lamp changes survive missing acknowledgment, unknown bytes preserve outputs, CR/LF are silent',()=>{
 const r=run({room:false,porch:true},49,[[0,Infinity]]);assert.deepEqual(r.outputs,{room:true,porch:true});assert.equal(r.received,'');assert.equal(r.complete,false);
 assert.equal(run(r.outputs,88).received,'ERR\n');for(const b of[10,13]){const ignored=run(r.outputs,b);assert.equal(ignored.ignored,true);assert.equal(ignored.elapsedUs,0);assert.equal(ignored.received,'');}
 assert.equal(run(r.outputs,83).received,'R0 P0\n');
});
test('a LOW RTS after the shared budget still permits writing; blocked RTS produces a prefix',()=>{
 assert.equal(run({room:false,porch:false},63,[[2000,500042]]).received,'R0 P0\n');
 assert.equal(run({room:false,porch:false},63,[[2000,Infinity]]).received,'R0');
 assert.throws(()=>run({room:false,porch:false},256),RangeError);
});
