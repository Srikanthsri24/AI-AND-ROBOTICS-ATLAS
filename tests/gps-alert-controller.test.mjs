import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const require=createRequire(import.meta.url);
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const {gpsAlertInitial,gpsAlertLoop}=require('../src/data/gps-alert-controller.ts');
const loop=(state,time,extra={})=>gpsAlertLoop(state,{pressed:false,...extra},time);
test('short taps do not alert; a continuous hold activates exactly at 650 ms',()=>{
 let s=loop(gpsAlertInitial(),100,{pressed:true}).state;
 assert.equal(loop(s,749,{pressed:true}).lamp,false);
 const alert=loop(s,750,{pressed:true});
 assert.equal(alert.lamp,true);assert.deepEqual(alert.messages,['TEST ALERT','No fresh GPS fix']);
 s=loop(s,749).state;s=loop(s,800,{pressed:true}).state;
 assert.equal(loop(s,1449,{pressed:true}).lamp,false);
});
test('freshness includes 3500 ms and rejects stale or explicitly invalid fixes',()=>{
 let s=loop(gpsAlertInitial(),0,{pressed:true,sentence:{parsed:true,fix:true,latitude:12.25,longitude:77.5}}).state;
 s=loop(s,650,{pressed:true}).state;
 // Arrange the next report deadline independently of the freshness boundary.
 s={...s,reported:2500};
 assert.deepEqual(loop(s,3500).messages,['Fresh fix: 12.25000,77.50000']);
 assert.deepEqual(loop(s,3501).messages,['No fresh GPS fix']);
 assert.deepEqual(loop(s,3500,{sentence:{parsed:true,fix:false,latitude:0,longitude:0}}).messages,['No fresh GPS fix']);
 assert.equal(loop(s,3500,{sentence:{parsed:false,fix:false,latitude:0,longitude:0}}).state.valid,true);
});
test('acknowledgement stops streaming and a held consumed button needs release',()=>{
 let s=loop(gpsAlertInitial(),0,{pressed:true}).state;
 s=loop(s,650,{pressed:true}).state;
 const ack=loop(s,1650,{pressed:true,serialByte:'a'});
 assert.equal(ack.lamp,false);assert.equal(ack.messages.length,1);
 assert.equal(loop(ack.state,5000,{pressed:true}).lamp,false);
 s=loop(ack.state,5001).state;s=loop(s,5010,{pressed:true}).state;
 assert.equal(loop(s,5660,{pressed:true}).lamp,true);
});
test('ack processing precedes a newly qualifying hold, matching sketch loop order',()=>{
 let s=loop(gpsAlertInitial(),0,{pressed:true}).state;
 s=loop(s,650,{pressed:true}).state;s=loop(s,700).state;s=loop(s,800,{pressed:true}).state;
 const result=loop(s,1450,{pressed:true,serialByte:'a'});
 assert.equal(result.lamp,true);assert.deepEqual(result.messages,['Test alert acknowledged. Location stream stopped.','TEST ALERT','No fresh GPS fix']);
});
test('millis rollover preserves hold timing and one-second report intervals',()=>{
 let s=loop(gpsAlertInitial(),0xffffff00,{pressed:true}).state;
 assert.equal(loop(s,0xffffff00+649,{pressed:true}).lamp,false);
 const r=loop(s,0xffffff00+650,{pressed:true});assert.equal(r.lamp,true);
 assert.equal(loop(r.state,0xffffff00+1649,{pressed:true}).messages.length,0);
 assert.equal(loop(r.state,0xffffff00+1650,{pressed:true}).messages.length,1);
 assert.throws(()=>loop(s,NaN),RangeError);
});
test('manufacturer board source is pinned and maps all nine UART contacts',()=>{
 const layout=JSON.parse(readFileSync(new URL('../src/data/gps-alert-board-layout.json',import.meta.url)));
 assert.equal(layout.source.boardGitBlob,'b8504ec91cb26448a73c1e50f2e041a8a5cc4137');
 assert.equal(layout.header.TX,'5');assert.equal(layout.header.RX,'4');assert.equal(layout.header.VIN,'2');
 assert.equal(Object.keys(layout.header).length,9);
 assert.equal(layout.elements.find(e=>e.name==='U1').package,'FGPMMOPA6H');
});
