import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-fitted-circuit.ts'),{greenhouseWires}=require('../src/data/greenhouse-circuit.ts');
const specs=[['soil','soil-harness','greenhouseSoilHarnessPose',4],['temperature','temperature-harness','greenhouseTemperatureHarnessPose',3],['references','reference-jumpers','greenhouseReferencePose',6],['drivers','driver-harness','greenhouseDriverHarnessPose',8],['pump','pump-leads','greenhousePumpLeadPose',4],['fan','fan-output','greenhouseFanOutputPose',3],['supply','load-supply','greenhouseSupplyPose',5]];
const fittings=complete=>Object.fromEntries(specs.map(([key,file,fn,max])=>[key,require('../src/data/greenhouse-'+file+'.ts')[fn](complete?max:0)]));
const sources={shieldSeated:true,usbSeated:true,usbOn:true,loadOn:true};
function fields(o,p=[]){return Object.entries(o).flatMap(([k,v])=>typeof v==='number'?[[...p,k]]:fields(v,[...p,k]));}
function set(o,path,n){const last=path.at(-1);for(const k of path.slice(0,-1))o=o[k];o[last]=n;}
test('all twenty-one physically retained wires feed the actual operating graph',()=>{
 const f=fittings(true);assert.deepEqual([...d.greenhouseFittedWires(f)].sort(),greenhouseWires.map(w=>w[0]).sort());
 const c=d.greenhouseFittedCircuit(f,sources);assert.equal(c.soil,true);assert.equal(c.temperature,true);for(const channel of ['pump','fan'])assert.deepEqual(c[channel],{supply:true,reference:true,signal:true,output:true});
 assert.equal(d.greenhouseFittedWires(fittings(false)).size,0);
});
test('each partly seated physical end removes only its affected conductor(s)',()=>{
 const baseline=fittings(true);for(const path of fields(baseline)){
  for(const progress of [0,.5,.999999]){const f=structuredClone(baseline);set(f,path,progress);const wires=d.greenhouseFittedWires(f);
   if(path.join('.')==='supply.barrel'){assert.equal(wires.size,21);assert.equal(d.greenhouseFittedCircuit(f,sources).load,false);}
   else assert.ok(wires.size<21,path.join('.'));
  }
 }
});
test('a shared plug removes all its three inputs, without disconnecting unrelated channels',()=>{
 const f=fittings(true);f.drivers.pump.plug=.99;const w=d.greenhouseFittedWires(f);for(const id of ['pump-vin','pump-ground','pump-signal'])assert.equal(w.has(id),false);for(const id of ['fan-vin','fan-ground','fan-signal','soil-signal'])assert.equal(w.has(id),true);
 const c=d.greenhouseFittedCircuit(f,sources);assert.equal(c.pump.signal,false);assert.equal(c.pump.supply,false);assert.equal(c.fan.supply,true);
});
test('source switches and independent positive rails remain electrically meaningful',()=>{
 const f=fittings(true);f.supply.feeds.positive=[1,.999];const c=d.greenhouseFittedCircuit(f,sources);assert.equal(c.logic,true);assert.equal(c.soil,true);assert.equal(c.pump.supply,false);assert.equal(c.fan.supply,false);
 const off=d.greenhouseFittedCircuit(fittings(true),{...sources,usbOn:false});assert.equal(off.logic,false);assert.equal(off.load,true);assert.equal(off.pump.signal,false);
});
test('invalid fitting values are rejected instead of earning wiring records',()=>{
 for(const path of fields(fittings(true)))for(const value of [NaN,Infinity,-.1,1.1]){const f=fittings(true);set(f,path,value);assert.throws(()=>d.greenhouseFittedWires(f),RangeError,path.join('.'));}
});
test('fitting removal reaches physical pump/fan operation instead of only a status badge',()=>{
 const{greenhouseOperationInitial,greenhouseOperationAdvance}=require('../src/data/greenhouse-operation.ts');
 const run=f=>greenhouseOperationAdvance(greenhouseOperationInitial(100),{...d.greenhouseFittedCircuitInput(f,sources),program:'greenhouse',soilAdc:570,temperatureAdc:164,references:{dry:570,wet:300}},300);
 const full=run(fittings(true));assert.equal(full.pumpPowered,true);assert.equal(full.fanPowered,true);assert.ok(full.pumpPoweredMs>0&&full.fanPoweredMs>0);
 for(const [path,pump,fan]of [
  [['pump','negative','1'],false,true],
  [['fan','ends','negative'],true,false],
  [['drivers','pump','ends','signal'],false,true],
  [['references','common-ground','1'],false,false],
  [['supply','feeds','positive','1'],false,false],
  [['supply','barrel'],false,false],
 ]){const f=fittings(true);set(f,path,.999);const result=run(f);assert.equal(result.pumpPowered,pump,path.join('.')+' pump');assert.equal(result.fanPowered,fan,path.join('.')+' fan');}
});

test('rendered USB plug withdrawal gates operating power independently of the host switch',()=>{
 const{greenhouseOperationInitial,greenhouseOperationAdvance}=require('../src/data/greenhouse-operation.ts');
 for(const unoWithdrawal of [0,.001,6,12])for(const hostWithdrawal of [0,.001,6,12]){
  const input=d.greenhousePhysicalCircuitInput(fittings(true),{shieldSeated:true,usbOn:true,loadOn:true,usb:{unoWithdrawal,hostWithdrawal}});
  const result=greenhouseOperationAdvance(greenhouseOperationInitial(100),{...input,program:'greenhouse',soilAdc:570,temperatureAdc:164,references:{dry:570,wet:300}},300),connected=unoWithdrawal===0&&hostWithdrawal===0;
  assert.equal(input.usbSeated,connected);assert.equal(result.pumpPowered,connected);assert.equal(result.fanPowered,connected);
 }
});
