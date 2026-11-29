import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-network.ts'),{greenhouseControllerInitial,greenhouseControllerAdvance}=require('../src/data/greenhouse-workshop-controller.ts');
const controller=()=>greenhouseControllerAdvance(greenhouseControllerInitial(),{usb:true,soilAdc:570,temperatureAdc:164},300);
const input=()=>({fitting:{shield:1,host:1},host:{address:'192.168.4.10',mask:'255.255.255.0'},logicPowered:true,programLoaded:true,pageOpen:true,controller:controller()});
test('only a seated cable and configured private host can reach the loaded Uno page',()=>{
 for(const shield of [0,.5,.999,1])for(const host of [0,.5,.999,1]){const i=input();i.fitting={shield,host};const s=d.greenhouseTelemetryAdvance(d.greenhouseTelemetryInitial(),i,0);assert.equal(s.reachable,shield===1&&host===1);assert.equal(s.reading!==null,s.reachable);}
 for(const flag of ['logicPowered','programLoaded','pageOpen']){const i=input();i[flag]=false;assert.equal(d.greenhouseTelemetryAdvance(d.greenhouseTelemetryInitial(),i,0).reading,null);}
 for(const address of ['192.168.4.0','192.168.4.20','192.168.4.255','192.168.1.10','192.168.4.010','192.168.4.256','localhost'])assert.equal(d.greenhouseHostConfigured({address,mask:'255.255.255.0'}),false,address);
 assert.equal(d.greenhouseHostConfigured({address:'192.168.4.10',mask:'255.255.0.0'}),false);
});
test('remote readings refresh every two seconds and become explicitly stale on unplug',()=>{
 const i=input();let s=d.greenhouseTelemetryAdvance(d.greenhouseTelemetryInitial(),i,0);assert.equal(s.requests,1);assert.equal(s.reading.raw,570);
 i.controller={...i.controller,raw:300};s=d.greenhouseTelemetryAdvance(s,i,1999);assert.equal(s.requests,1);assert.equal(s.reading.raw,570);s=d.greenhouseTelemetryAdvance(s,i,1);assert.equal(s.requests,2);assert.equal(s.reading.raw,300);
 i.fitting.host=.999;s=d.greenhouseTelemetryAdvance(s,i,0);assert.equal(s.fresh,false);assert.equal(s.reachable,false);assert.equal(s.reading.raw,300);assert.equal(s.receivedAtMs,2000);
 i.fitting.host=1;s=d.greenhouseTelemetryAdvance(s,i,0);assert.equal(s.requests,3);assert.equal(s.fresh,true);
});
test('network status and failed polls do not mutate the local controller',()=>{
 const i=input(),before=structuredClone(i.controller);let s=d.greenhouseTelemetryInitial();for(let n=0;n<30;n++){i.fitting.host=n%2;s=d.greenhouseTelemetryAdvance(s,i,137);assert.deepEqual(i.controller,before);}
 assert.throws(()=>d.greenhouseTelemetryAdvance(s,i,NaN),RangeError);assert.throws(()=>d.greenhouseNetworkMated({shield:1,host:1.1}),RangeError);
});
test('water delivery and fan motion continue identically while the remote cable is removed',()=>{
 const{greenhouseOperationInitial,greenhouseOperationAdvance}=require('../src/data/greenhouse-operation.ts'),{greenhouseWires}=require('../src/data/greenhouse-circuit.ts');
 const operating={wires:new Set(greenhouseWires.map(w=>w[0])),shieldSeated:true,usbSeated:true,usbOn:true,barrelSeated:true,loadOn:true,program:'greenhouse',soilAdc:570,temperatureAdc:164,references:{dry:570,wet:300}};
 let observed=greenhouseOperationInitial(100),baseline=greenhouseOperationInitial(100),telemetry=d.greenhouseTelemetryInitial();
 for(let n=0;n<48;n++){
  observed=greenhouseOperationAdvance(observed,operating,250);baseline=greenhouseOperationAdvance(baseline,operating,250);
  telemetry=d.greenhouseTelemetryAdvance(telemetry,{...input(),controller:observed.controller,fitting:{shield:1,host:n<8||n>35?1:0}},250);
  assert.deepEqual(observed,baseline);if(n>=8&&n<=35)assert.equal(telemetry.fresh,false);
 }
 assert.ok(observed.pumpPoweredMs>0&&observed.fanPoweredMs>0);assert.ok(observed.fanPhase>0);assert.equal(telemetry.fresh,true);
});
