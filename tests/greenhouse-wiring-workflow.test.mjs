import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-wiring-workflow.ts'),{greenhouseFittedWires,greenhousePhysicalCircuitInput}=require('../src/data/greenhouse-fitted-circuit.ts'),{greenhouseCircuit}=require('../src/data/greenhouse-circuit.ts'),{greenhouseNetworkMated}=require('../src/data/greenhouse-network.ts');
test('the ordered wiring workflow earns connections from retained physical ends',()=>{
 const initial=d.greenhouseWiringPose(0);assert.equal(greenhouseFittedWires(initial.fittings).size,0);assert.equal(initial.usb.hostWithdrawal,12);assert.equal(initial.usb.unoWithdrawal,12);
 let previous=0;for(let p=0;p<=37;p+=.25){const s=d.greenhouseWiringPose(p),size=greenhouseFittedWires(s.fittings).size;assert.ok(size>=previous);previous=size;const c=greenhouseCircuit(greenhousePhysicalCircuitInput(s.fittings,{shieldSeated:true,usbOn:true,loadOn:true,usb:s.usb}));if(p<35)assert.equal(c.logic,false);if(p<33)assert.equal(c.load,false);if(p<37)assert.equal(greenhouseNetworkMated(s.network),false);}
 const complete=d.greenhouseWiringPose(37),c=greenhouseCircuit(greenhousePhysicalCircuitInput(complete.fittings,{shieldSeated:true,usbOn:true,loadOn:true,usb:complete.usb}));assert.equal(greenhouseFittedWires(complete.fittings).size,21);assert.equal(c.soil,true);assert.equal(c.temperature,true);for(const ch of ['pump','fan'])assert.deepEqual(c[ch],{supply:true,reference:true,signal:true,output:true});assert.equal(complete.complete,true);assert.equal(greenhouseNetworkMated(complete.network),true);
});
test('disconnecting the load source precedes reopening any fitting action',()=>{
 for(const source of [{usbOn:true,loadOn:false},{usbOn:false,loadOn:true},{usbOn:true,loadOn:true}])assert.equal(d.greenhouseWiringAdvance(15.2,2000,source),15.2);
 assert.equal(d.greenhouseWiringAdvance(15.2,1600,{usbOn:false,loadOn:false}),16.2);assert.equal(d.greenhouseWiringAdvance(36.5,1600,{usbOn:false,loadOn:false}),37);
});
test('returning to an earlier physical step removes dependent circuit connections',()=>{
 const all=d.greenhouseWiringPose(37),back=d.greenhouseWiringPose(28);assert.equal(greenhouseFittedWires(all.fittings).size,21);assert.equal(greenhouseFittedWires(back.fittings).has('load-5v'),false);assert.equal(back.usb.unoWithdrawal,12);assert.equal(greenhouseNetworkMated(back.network),false);assert.equal(back.complete,false);assert.throws(()=>d.greenhouseWiringPose(38),RangeError);assert.throws(()=>d.greenhouseWiringAdvance(0,NaN,{usbOn:false,loadOn:false}),RangeError);
});
test('every fitting action has its own clear instruction and endpoint reversal works',()=>{
 assert.equal(d.greenhouseWiringInstructions.length,37);for(let n=0;n<37;n++){const i=d.greenhouseWiringInstruction(n);assert.ok(i.title.length>8&&i.how.length>50);}
 const off={usbOn:false,loadOn:false};assert.equal(d.greenhouseWiringApproach(37,36,1600,off),36);assert.equal(d.greenhouseWiringApproach(0,1,3000,off),1);assert.equal(d.greenhouseWiringApproach(1,0,3000,off),0);assert.equal(d.greenhouseWiringApproach(37,36,1600,{usbOn:true,loadOn:false}),37);
});
