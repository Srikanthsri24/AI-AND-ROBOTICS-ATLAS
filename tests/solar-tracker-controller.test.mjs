import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const c=require('../src/data/solar-tracker-controller.ts'),host=require('../scripts/check-solar-tracker-sketch.cjs');
const input=(light=[700,700,700,700],extra={})=>({light,temperature:27.25,humidity:44.75,...extra});
test('actual downloaded sketch agrees through irregular clocks, all sensor directions, darkness, weather faults and uint32 rollover',()=>{
  const rows=[];let now=0,seed=29;for(let i=0;i<12000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;now=(now+[0,1,49,50,51,1001][i%6])>>>0;rows.push({now,...input(Array.from({length:4},(_,j)=>(seed>>>(j*6))&1023),{temperature:i%37?27.25:NaN,humidity:i%41?44.75:NaN})});}
  rows.push(...[0xfffffff0,0xffffffff,0,33,34,1000,2000].map(now=>({now,...input([300,900,300,900])})));
  for(const found of[true,false]){const actual=host(found,rows);assert.equal(actual.header,c.trackerSerialHeader);let s=c.trackerControllerSetup(found);for(let i=0;i<rows.length;i++){const before=s;s=c.trackerControllerLoop(s,rows[i].now,rows[i]);const r=actual.rows[i];for(const key of['pan','tilt','level','panError','tiltError','lastStep','lastReport'])assert.equal(r[key],s[key],`${key} row ${i}`);assert.equal(r.weatherCalls,found?s.reports:0);assert.equal(r.reads,s.steps>before.steps?'00112233':'');assert.equal(r.line,s.reports>before.reports?s.lines.at(-1):'');}}
});
test('deadband is inclusive; darkness freezes both angles but reports weather',()=>{
  assert.equal(c.trackerFollow(90,36,1,45,135),90);assert.equal(c.trackerFollow(90,-36,1,45,135),90);assert.equal(c.trackerFollow(90,37,1,45,135),92);assert.equal(c.trackerFollow(90,-37,-1,45,135),92);
  let s=c.trackerControllerLoop(c.trackerControllerSetup(true),50,input([0,200,0,200]));assert.equal(s.level,100);assert.equal(s.pan,90);s=c.trackerControllerLoop(s,1000,input([0,200,0,200]));assert.equal(s.pan,90);assert.match(s.lines.at(-1),/,27.2,44.7$/);
});
test('both axes reach sketch limits and reverse without overtravel',()=>{
  let s=c.trackerControllerSetup(true);for(let t=50;t<=5000;t+=50)s=c.trackerControllerLoop(s,t,input([600,1023,200,600]));assert.equal(s.pan,135);assert.equal(s.tilt,125);for(let t=5050;t<=15000;t+=50)s=c.trackerControllerLoop(s,t,input([200,0,1023,200]));assert.equal(s.pan,45);assert.equal(s.tilt,55);
});
test('late loops take one step, not a fictitious burst of catch-up servo commands',()=>{
  const s=c.trackerControllerLoop(c.trackerControllerSetup(true),3000,input([0,1023,0,1023]));assert.equal(s.pan,92);assert.equal(s.steps,1);assert.equal(s.reports,1);assert.equal(s.lastStep,3000);
});
test('missing weather at boot stays unavailable while tracking continues; read failures print nan',()=>{
  let s=c.trackerControllerLoop(c.trackerControllerSetup(false),1000,input([0,1023,0,1023]));assert.equal(s.pan,92);assert.match(s.lines.at(-1),/,nan,nan$/);s=c.trackerControllerLoop(c.trackerControllerSetup(true),1000,input(undefined,{temperature:NaN}));assert.match(s.lines.at(-1),/,nan,44.7$/);
});
test('invalid ADC and clock inputs cannot silently become valid readings',()=>{
  const s=c.trackerControllerSetup(true);for(const now of[-1,1.5,0x100000000])assert.throws(()=>c.trackerControllerLoop(s,now,input()),RangeError);assert.throws(()=>c.trackerControllerLoop(s,50,input([1024,0,0,0])),RangeError);
});
