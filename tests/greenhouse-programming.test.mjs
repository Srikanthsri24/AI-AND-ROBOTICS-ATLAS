import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-programming.ts'),{greenhouseWires}=require('../src/data/greenhouse-circuit.ts'),op=require('../src/data/greenhouse-operation.ts'),fluid=require('../src/data/greenhouse-fluid.ts');
const input=(overrides={})=>({wires:new Set(greenhouseWires.map(w=>w[0])),shieldSeated:true,usbSeated:true,usbOn:true,barrelSeated:true,loadOn:false,atMs:1000,...overrides});
test('the downloadable main program uses the measured pair and leaves all other behavior unchanged',()=>{
 const {smartGreenhouseProgram}=require('../src/data/smart-greenhouse.ts'),artifact=d.greenhouseProgramArtifact('greenhouse',{dry:760,wet:340});assert.ok(artifact.source.includes('const int DRY_ADC=760, WET_ADC=340;'));assert.equal(artifact.source.replace('const int DRY_ADC=760, WET_ADC=340;','const int DRY_ADC=570, WET_ADC=300;'),smartGreenhouseProgram.source);assert.equal(artifact.language,'Arduino C++');assert.deepEqual(artifact.libraries,['Ethernet']);
 assert.equal(d.greenhouseProgramArtifact('calibration',null).source,require('../src/data/greenhouse-calibration.ts').greenhouseCalibrationProgram);assert.equal(d.greenhouseProgramArtifact('pump-calibration',null).source,require('../src/data/greenhouse-pump-calibration.ts').greenhousePumpCalibrationProgram);
 for(const refs of [null,{dry:300,wet:570},{dry:920,wet:300},{dry:570.5,wet:300}])assert.throws(()=>d.greenhouseProgramArtifact('greenhouse',refs),RangeError);
});
test('load source ON, missing USB/stack and missing measurements cannot change the model program',()=>{
 const before=d.greenhouseModelProgramInitial(),operation=op.greenhouseOperationInitial(120);for(const overrides of [{loadOn:true},{usbOn:false},{usbSeated:false},{shieldSeated:false}]){
  const r=d.greenhouseLoadModelProgram(before,operation,input(overrides),'greenhouse',{dry:760,wet:340});assert.ok(r.reason);assert.equal(r.program,before);assert.equal(r.operation,operation);
 }
 assert.ok(d.greenhouseLoadModelProgram(before,operation,input(),'greenhouse',null).reason);assert.throws(()=>d.greenhouseLoadModelProgram(before,operation,input({atMs:-1}),'calibration',null),RangeError);
});
test('loading resets the controller but preserves real water, angle and accumulated physical time',()=>{
 const f=fluid.greenhouseFluidAdvance(fluid.greenhouseFluidInitial(120,'catch'),{powered:true},15500),moving=op.greenhouseOperationAdvance({...op.greenhouseOperationInitial(120),fluid:f},{...input({loadOn:true}),program:'greenhouse',references:{dry:570,wet:300},soilAdc:570,temperatureAdc:164},1000);
 const saved=structuredClone(moving),r=d.greenhouseLoadModelProgram(d.greenhouseModelProgramInitial(),moving,input(),'calibration',null);assert.equal(r.reason,null);assert.equal(r.operation.fluid,moving.fluid);assert.deepEqual(moving,saved);assert.equal(r.operation.controller.clockMs,0);assert.equal(r.operation.controller.pump,false);assert.equal(r.operation.pumpPowered,false);assert.equal(r.operation.fanPowered,false);assert.equal(r.operation.fanPhase,moving.fanPhase);assert.equal(r.operation.pumpPoweredMs,moving.pumpPoweredMs);assert.ok(r.operation.fluid.catchMl>0);assert.equal(fluid.greenhouseFluidInventory(r.operation.fluid),fluid.greenhouseFluidInventory(moving.fluid));
});
test('recording new references does not silently reprogram the running controller',()=>{
 const references={dry:760,wet:340},r=d.greenhouseLoadModelProgram(d.greenhouseModelProgramInitial(),op.greenhouseOperationInitial(120),input(),'greenhouse',references);assert.equal(r.reason,null);references.dry=570;references.wet=300;assert.deepEqual(r.program.references,{dry:760,wet:340});assert.equal(d.greenhouseLoadedReferencesMatch(r.program,references),false);
 const settings=d.greenhouseLoadedProgramSettings(r.program),run=op.greenhouseOperationAdvance(r.operation,{...input({loadOn:true}),...settings,soilAdc:570,temperatureAdc:164},250);assert.equal(run.controller.moisture,45);assert.equal(run.pumpPowered,false);
 const reloaded=d.greenhouseLoadModelProgram(r.program,run,input({atMs:1250}),'greenhouse',references),next=op.greenhouseOperationAdvance(reloaded.operation,{...input({loadOn:true}),...d.greenhouseLoadedProgramSettings(reloaded.program),soilAdc:570,temperatureAdc:164},250);assert.equal(next.controller.moisture,0);assert.equal(next.pumpPowered,true);
});
test('measurement-only programs keep the autonomous controller disabled',()=>{
 for(const kind of ['calibration','pump-calibration']){const r=d.greenhouseLoadModelProgram(d.greenhouseModelProgramInitial(),op.greenhouseOperationInitial(120),input(),kind,null),s=op.greenhouseOperationAdvance(r.operation,{...input({loadOn:true}),...d.greenhouseLoadedProgramSettings(r.program),soilAdc:570,temperatureAdc:164},1000);assert.equal(s.pumpPowered,false);assert.equal(s.fanPowered,false);}
});
test('generated custom-reference sketches match browser control behavior when compiled as C++',async()=>{
 const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path'),{execFileSync}=await import('node:child_process'),{greenhouseControllerInitial,greenhouseControllerAdvance}=require('../src/data/greenhouse-workshop-controller.ts'),dir=mkdtempSync(join(tmpdir(),'atlas-greenhouse-measured-program-'));
 try{
  for(const refs of [{dry:760,wet:340},{dry:640,wet:260}]){
   const source=d.greenhouseProgramArtifact('greenhouse',refs).source,constants=source.slice(source.indexOf('const byte PUMP='),source.indexOf('byte mac[]')),globals=source.slice(source.indexOf('unsigned long sampled='),source.indexOf('void control(')),control=source.slice(source.indexOf('void control('),source.indexOf('void reply(')),cpp=join(dir,'control.cpp'),bin=join(dir,'control');
   writeFileSync(cpp,[
    '#include <iostream>','#include <iomanip>','#include <algorithm>','#define F(x) x',
    'using byte=unsigned char;const byte A0=14,A1=15;int soilInput=0,tempInput=0;bool pins[32]={};',
    'struct SerialMock{template<class... T>void print(T... v){}template<class... T>void println(T... v){}} Serial;',
    'long map(long x,long a,long b,long c,long d){return (x-a)*(d-c)/(b-a)+c;}long constrain(long x,long a,long b){return std::min(b,std::max(a,x));}int analogRead(byte p){return p==A0?soilInput:tempInput;}void digitalWrite(byte p,bool v){pins[p]=v;}',
    constants,globals,control,
    'int main(){unsigned long now;std::cout<<std::setprecision(9);while(std::cin>>now>>soilInput>>tempInput){control(now);std::cout<<raw<<" "<<moisture<<" "<<celsius<<" "<<valid<<" "<<pump<<" "<<fan<<" "<<soak<<" "<<pins[PUMP]<<" "<<pins[FAN]<<"\\n";}}',
   ].join('\n'));
   execFileSync('clang++',['-std=c++17',cpp,'-o',bin]);const timeline=Array.from({length:4000},(_,n)=>({now:n+1,soilAdc:n>=1000&&n<1250?0:580,temperatureAdc:n<2000?164:154})),rows=execFileSync(bin,[],{input:timeline.map(r=>[r.now,r.soilAdc,r.temperatureAdc].join(' ')).join('\n')+'\n',encoding:'utf8'}).trim().split('\n');assert.equal(rows.length,4000);
   let s=greenhouseControllerInitial();for(let n=0;n<4000;n++){s=greenhouseControllerAdvance(s,{usb:true,...timeline[n]},1,refs);const [raw,index,temp,valid,pump,fan,soak,pPump,pFan]=rows[n].split(' ').map(Number);assert.deepEqual([s.raw,s.moisture,+s.valid,+s.pump,+s.fan,+s.soak,+s.pump,+s.fan],[raw,index,valid,pump,fan,soak,pPump,pFan]);assert.ok(Math.abs(s.celsius-temp)<.00001);}
  }
 }finally{rmSync(dir,{recursive:true,force:true});}
});
