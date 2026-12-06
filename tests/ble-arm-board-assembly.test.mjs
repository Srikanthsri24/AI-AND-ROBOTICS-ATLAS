import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const f=require('../src/data/ble-arm-assembly-flow.ts'),d=require('../src/data/ble-arm-board-assembly.ts'),a=require('../src/data/rover-arm-assembly.ts');
function mechanics(){let s=f.bleArmAssemblyInitial();for(let ch=0;ch<6;ch++){
 for(const action of[{type:'select',channel:ch},{type:'power',source:'logic',on:true},{type:'power',source:'servo',on:true},{type:'connect',connected:true}])s=f.bleArmAssemblyAct(s,action);
 for(const check of['neutral','jog','return'])for(const action of[{type:'request',check},{type:'advance',ms:1500},{type:'observe',check}])s=f.bleArmAssemblyAct(s,action);
 for(const action of[{type:'power',source:'servo',on:false},{type:'power',source:'logic',on:false},{type:'record'}])s=f.bleArmAssemblyAct(s,action);
 }s=f.bleArmAssemblyAct(s,{type:'begin-mechanics'});for(const fit of a.raArmMechanicalFits){s=f.bleArmAssemblyAct(s,{type:'fit',id:fit.id});s=f.bleArmAssemblyAct(s,{type:'advance',ms:1000});}return s;}
test('board stage starts empty and cannot bypass mechanical assembly',()=>{
 const s=f.bleArmAssemblyInitial();assert.deepEqual(s.boards,{completed:[],active:null,progress:0});assert.throws(()=>f.bleArmAssemblyAct(s,{type:'begin-boards'}),/mechanical/);assert.throws(()=>d.bleArmBoardFitStart(s.boards,'uno-spacers',s.assembly,{usb:false,servoSupply:false}),/mechanical/);assert.deepEqual(d.bleArmSecuredBoards(s.boards),[]);
});
test('mounts use four Uno holes, four driver holes and the two real radio holes',()=>{
 assert.deepEqual(d.bleArmBoards.map(board=>d.bleArmBoardMounts.filter(p=>p.board===board).length),[4,4,2]);assert.equal(d.bleArmBoardFits.length,12);assert.equal(new Set(d.bleArmBoardFits.map(f=>f.part)).size,12);
 for(const board of d.bleArmBoards){const points=d.bleArmBoardMounts.filter(p=>p.board===board);assert.equal(new Set(points.map(p=>p.x+','+p.z)).size,points.length);assert(points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)));}
});
test('ordered source-checked build animates all twelve controller fittings before becoming ready',()=>{
 let s=f.bleArmAssemblyAct(mechanics(),{type:'begin-boards'});assert.equal(s.phase,'boards');assert.deepEqual(s.boards.completed,[]);assert(!f.bleArmControllersReady(s));assert.throws(()=>f.bleArmAssemblyAct(s,{type:'fit',id:'radio-board'}),/displayed order/);
 for(const fit of d.bleArmBoardFits){s=f.bleArmAssemblyAct(s,{type:'fit',id:fit.id});s=f.bleArmAssemblyAct(s,{type:'advance',ms:500});const p=d.bleArmBoardPart(s.boards,fit.part);assert(p.visible&&Math.abs(p.progress-.5)<1e-12);assert(!f.bleArmControllersReady(s));s=f.bleArmAssemblyAct(s,{type:'advance',ms:500});}
 assert.deepEqual(d.bleArmSecuredBoards(s.boards),['uno','pca','radio']);assert(f.bleArmControllersReady(s));assert.equal(s.assembly.completed.length,a.raArmMechanicalFits.length);assert.equal(s.assembly.calibrated.length,6);assert(!s.service.bench.host&&!s.service.bench.servo);
});
test('powered, duplicate and active controller fittings are rejected',()=>{
 const s=f.bleArmAssemblyAct(mechanics(),{type:'begin-boards'});for(const power of[{usb:true,servoSupply:false},{usb:false,servoSupply:true}])assert.throws(()=>d.bleArmBoardFitStart(s.boards,'uno-spacers',s.assembly,power),/Disconnect/);
 const active=d.bleArmBoardFitStart(s.boards,'uno-spacers',s.assembly,{usb:false,servoSupply:false});assert.throws(()=>d.bleArmBoardFitStart(active,'uno-spacers',s.assembly,{usb:false,servoSupply:false}),/order/);const done=d.bleArmBoardFitAdvance(active,1000);assert.throws(()=>d.bleArmBoardFitStart(done,'uno-spacers',s.assembly,{usb:false,servoSupply:false}),/order/);assert.throws(()=>f.bleArmAssemblyAct(s,{type:'power',source:'logic',on:true}),/disconnected/);
});
test('invalid intervals, unknown fits and future hardware stay unready',()=>{
 const s=d.bleArmBoardAssemblyInitial();for(const ms of[-1,Infinity,NaN])assert.throws(()=>d.bleArmBoardFitAdvance(s,ms),RangeError);assert.deepEqual(d.bleArmBoardPart(s,'ble-arm-radio-pcb'),{visible:false,progress:0});assert.deepEqual(d.bleArmBoardPart(s,'unknown'),{visible:false,progress:0});assert.throws(()=>d.bleArmBoardFitStart(s,'unknown',mechanics().assembly,{usb:false,servoSupply:false}),RangeError);
});
