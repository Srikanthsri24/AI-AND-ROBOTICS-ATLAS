import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-calibration.ts'),{greenhouseWires}=require('../src/data/greenhouse-circuit.ts');
const input=(overrides={})=>({wires:new Set(greenhouseWires.map(w=>w[0])),shieldSeated:true,usbSeated:true,usbOn:true,barrelSeated:true,loadOn:false,program:'calibration',kind:'dry',soilAdc:570,atMs:0,...overrides});
function collect(s,kind,values,start=0){for(let n=0;n<values.length;n++)s=d.greenhouseCalibrationSample(s,input({kind,soilAdc:values[n],atMs:start+n*250}));return s;}
test('both measured references are required; stable dry and wet captures preserve their actual values',()=>{
 let s=collect(d.greenhouseCalibrationInitial(),'dry',[571,570,569,570,570]);assert.equal(d.greenhouseCapturedReferences(s),null);let c=d.greenhouseCalibrationCapture(s,input({atMs:1000}));assert.equal(c.reason,null);assert.equal(c.state.dry,570);
 s=collect(c.state,'wet',[301,300,299,300,300],1250);c=d.greenhouseCalibrationCapture(s,input({kind:'wet',soilAdc:300,atMs:2250}));assert.equal(c.reason,null);assert.deepEqual(d.greenhouseCapturedReferences(c.state),{dry:570,wet:300});
});
test('enabled load power, missing USB, missing sensor conductors or the wrong program cannot earn a reference',()=>{
 const ready=collect(d.greenhouseCalibrationInitial(),'dry',[570,570,570,570,570]);
 for(const overrides of [{loadOn:true},{usbOn:false},{usbSeated:false},{shieldSeated:false},{program:'greenhouse'},{program:'none'},...['soil-5v','soil-ground','soil-signal','logic-5v','logic-ground'].map(id=>({wires:new Set(greenhouseWires.map(w=>w[0]).filter(w=>w!==id))}))]){
  const r=d.greenhouseCalibrationCapture(ready,input({...overrides,atMs:1000}));assert.ok(r.reason);assert.equal(r.state.dry,null);assert.equal(r.state.readings.length,0);
 }
});
test('freshness and real sample cadence prevent fast clicks from inventing five measurements',()=>{
 let s=d.greenhouseCalibrationInitial();for(let n=0;n<5;n++)s=d.greenhouseCalibrationSample(s,input({atMs:n}));assert.equal(s.readings.length,1);assert.ok(d.greenhouseCalibrationCapture(s,input({atMs:5})).reason);
 s=collect(d.greenhouseCalibrationInitial(),'dry',[570,570,570,570,570]);assert.ok(d.greenhouseCalibrationCapture(s,input({atMs:3000})).reason);assert.equal(d.greenhouseCalibrationCapture(s,input({atMs:3000})).state.readings.length,1);
});
test('moving or reversed samples are rejected without overwriting a saved reference',()=>{
 let s=collect(d.greenhouseCalibrationInitial(),'dry',[570,590,560,580,570]);assert.ok(d.greenhouseCalibrationCapture(s,input({atMs:1000})).reason);
 s=collect(d.greenhouseCalibrationInitial(),'dry',[570,570,570,570,570]);s=d.greenhouseCalibrationCapture(s,input({atMs:1000})).state;s=collect(s,'wet',[600,600,600,600,600],1250);const r=d.greenhouseCalibrationCapture(s,input({kind:'wet',soilAdc:600,atMs:2250}));assert.ok(r.reason);assert.equal(r.state.dry,570);assert.equal(r.state.wet,null);
});
test('losing power clears live samples while keeping the measured notebook reference',()=>{
 let s=collect(d.greenhouseCalibrationInitial(),'dry',[570,570,570,570,570]);s=d.greenhouseCalibrationCapture(s,input({atMs:1000})).state;s=d.greenhouseCalibrationSample(s,input({usbOn:false,atMs:1001}));assert.equal(s.dry,570);assert.equal(s.readings.length,0);assert.equal(d.greenhouseCapturedReferences(s),null);
});
test('invalid ADC signals and timestamps never become measurements',()=>{
 for(const soilAdc of [0,30,920,1023,NaN,570.5])assert.ok(d.greenhouseCalibrationCapture(d.greenhouseCalibrationInitial(),input({soilAdc})).reason);
 assert.throws(()=>d.greenhouseCalibrationSample(d.greenhouseCalibrationInitial(),input({atMs:-1})),RangeError);const s=d.greenhouseCalibrationSample(d.greenhouseCalibrationInitial(),input({atMs:1000}));assert.throws(()=>d.greenhouseCalibrationSample(s,input({atMs:999})),RangeError);
});
test('the downloadable calibration sketch compiles, samples at 250 ms and never commands either load',async()=>{
 const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path'),{execFileSync}=await import('node:child_process'),dir=mkdtempSync(join(tmpdir(),'atlas-greenhouse-calibration-'));
 try{
  const cpp=join(dir,'calibration.cpp'),bin=join(dir,'calibration');
  const stub=[
   '#include <iostream>',
   '#include <sstream>',
   'using byte=unsigned char;const byte A0=14,A1=15,OUTPUT=1;const bool LOW=false;unsigned long now=0;bool pins[32];int modes[32]={};',
   'unsigned long millis(){return now;}int analogRead(byte pin){return pin==A0?570:164;}void pinMode(byte pin,byte mode){modes[pin]=mode;}void digitalWrite(byte pin,bool v){pins[pin]=v;}',
   'struct SerialMock{std::ostringstream data;unsigned long baud=0;void begin(unsigned long b){baud=b;}template<class T>void print(T v){data<<v;}template<class T>void println(T v){data<<v<<"\\n";}} Serial;',
   d.greenhouseCalibrationProgram,
   'int main(){for(auto &p:pins)p=true;setup();if(Serial.baud!=115200||modes[5]!=OUTPUT||modes[6]!=OUTPUT||pins[5]||pins[6])return 1;for(now=0;now<=1000;now++){loop();if(pins[5]||pins[6])return 2;}std::cout<<Serial.data.str();}',
  ].join('\n');
  writeFileSync(cpp,stub);execFileSync('clang++',['-std=c++17',cpp,'-o',bin]);const rows=execFileSync(bin,[],{encoding:'utf8'}).trim().split('\n');assert.deepEqual(rows,Array(4).fill('SOIL_ADC=570,TEMP_ADC=164'));
 }finally{rmSync(dir,{recursive:true,force:true});}
});
