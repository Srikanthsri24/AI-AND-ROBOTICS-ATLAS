import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const C=require('../src/data/room-thermostat-controller.ts');
const input=(temperature=25,adc=512,ack=true)=>({temperature,adc,ack});
test('boot drives fan off; input changes wait for the 750 ms source sampling boundary',()=>{
 let s=C.roomThermostatBoot(input(35));assert.equal(s.fan,false);assert.equal(s.samples,0);
 s=C.roomThermostatLoop(s,input(35),749);assert.equal(s.samples,0);assert.equal(s.fan,false);
 s=C.roomThermostatLoop(s,input(35),750);assert.equal(s.fan,true);assert.equal(s.samples,1);
 s=C.roomThermostatLoop(s,input(10),1499);assert.equal(s.fan,true);
 s=C.roomThermostatLoop(s,input(10),1500);assert.equal(s.fan,false);
});
test('both threshold endpoints and the dead band preserve direction-dependent hysteresis',()=>{
 const target=C.roomThermostatTarget(512);let s=C.roomThermostatBoot(input());
 s=C.roomThermostatLoop(s,input(target+.5),750);assert.equal(s.fan,true);
 s=C.roomThermostatLoop(s,input(target),1500);assert.equal(s.fan,true);
 s=C.roomThermostatLoop(s,input(target-.5),2250);assert.equal(s.fan,false);
 s=C.roomThermostatLoop(s,input(target),3000);assert.equal(s.fan,false);
});
test('sensor failure latches not-ready, fan off and empty reading, then retries on next sample',()=>{
 let s=C.roomThermostatLoop(C.roomThermostatBoot(input()),input(35),750);assert(s.fan);
 s=C.roomThermostatLoop(s,input(null,512,false),1000);assert(s.fan,'Last valid command persists until the next source sample');
 s=C.roomThermostatLoop(s,input(null,512,false),1500);assert.equal(s.fan,false);assert.equal(s.sensorReady,false);assert.equal(s.reading,null);assert.match(s.serial,/unavailable/);
 s=C.roomThermostatLoop(s,input(35),2000);assert.equal(s.fan,false);
 s=C.roomThermostatLoop(s,input(35),2250);assert.equal(s.fan,true);assert(s.sensorReady);
});
test('library read failure differs from begin failure but both recover without a new sketch',()=>{
 let s=C.roomThermostatBoot(input(35,512,false));assert.equal(s.sensorReady,false);
 s=C.roomThermostatLoop(s,input(35,512,false),750);assert.equal(s.fan,false);
 s=C.roomThermostatLoop(s,input(null),1500);assert.equal(s.sensorReady,false);
 s=C.roomThermostatLoop(s,input(35),2250);assert(s.fan);
 const boot=C.roomThermostatBoot(input(35),3000);assert.equal(boot.fan,false);assert.equal(boot.sampledAt,0);
});
test('ADC endpoints and every intermediate code use the sketch float mapping',()=>{
 assert.equal(C.roomThermostatTarget(0),18);assert.equal(C.roomThermostatTarget(1023),32);
 for(let adc=1;adc<=1023;adc++)assert(C.roomThermostatTarget(adc)>C.roomThermostatTarget(adc-1));
 assert.throws(()=>C.roomThermostatTarget(1.1),RangeError);assert.throws(()=>C.roomThermostatTarget(1024),RangeError);
});
test('rollover is unsigned; delayed loops sample once rather than fabricating historical readings',()=>{
 let s=C.roomThermostatBoot(input());s=C.roomThermostatLoop(s,input(35),0xffffff00);assert.equal(s.samples,1);
 s=C.roomThermostatLoop(s,input(10),0xffffff00+749);assert(s.fan);
 s=C.roomThermostatLoop(s,input(10),0xffffff00+750);assert.equal(s.fan,false);assert.equal(s.sampledAt,494);
 s=C.roomThermostatLoop(s,input(35),0xffffff00+9000);assert.equal(s.samples,3);
 assert.throws(()=>C.roomThermostatLoop(s,input(),10),RangeError);
});
test('unchanged downloadable sketch agrees with controller over sampled edges, faults, ADC sweep and rollover',()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-room-parity-'));
 try{
 fs.writeFileSync(path.join(dir,'Wire.h'),'#pragma once\nstruct WireMock{void begin(){}void setWireTimeout(int,bool){}} Wire;\n');
 fs.writeFileSync(path.join(dir,'Adafruit_SHT31.h'),'#pragma once\nextern bool ack; extern float sampleTemperature; struct Adafruit_SHT31{bool begin(int){return ack;}float readTemperature(){return ack?sampleTemperature:NAN;}};\n');
 const pre=`#include <cstdint>\n#include <cmath>\n#include <iostream>\n#include <iomanip>\n#include <string>\nusing byte=unsigned char; using std::isfinite;\n#define A0 14\n#define OUTPUT 1\n#define LOW 0\n#define F(x) x\nuint32_t nowMs=0;bool ack=true,output=false;float sampleTemperature=25;int adc=512;uint32_t millis(){return nowMs;}void pinMode(int,int){}void digitalWrite(int,bool v){output=v;}int analogRead(int){return adc;}\nstruct SerialMock{int prints=0;float temperature=0,target=0;int numeric=0;void begin(int){}void print(float v,int){if(numeric++==0)temperature=v;else target=v;}void print(char){}void println(const char*){prints++;}} Serial;\n`;
 // AVR unsigned long is 32-bit. No source control flow or threshold expression is changed.
 const source=fs.readFileSync('public/project-files/smart_room_temperature.ino','utf8').replaceAll('unsigned long','uint32_t');
 const main=`\nint main(){setup();Serial.prints=0;unsigned long long at;int connected,valid;float t;while(std::cin>>at>>adc>>connected>>valid>>t){nowMs=uint32_t(at);ack=connected;sampleTemperature=valid?t:NAN;Serial.numeric=0;int before=Serial.prints;loop();std::cout<<sampledAt<<","<<fan<<","<<sensorReady<<","<<output<<","<<(Serial.prints-before)<<","<<Serial.numeric<<","<<std::setprecision(10)<<Serial.temperature<<","<<Serial.target<<"\\n";}}\n`;
 fs.writeFileSync(path.join(dir,'main.cpp'),pre+source+main);
 execFileSync('/usr/bin/clang++',['-std=c++17','-I',dir,path.join(dir,'main.cpp'),'-o',path.join(dir,'check')]);
 const cases=[];let at=0;
 for(let adc=0;adc<=1023;adc++){
  const target=C.roomThermostatTarget(adc);
  for(const t of[target+.5,target,target-.5,target]){at+=750;cases.push([at,adc,1,1,Math.fround(t)]);}
 }
 for(let n=0;n<32;n++){at+=n%3===0?749:750;cases.push([at,512,n%4!==0?1:0,n%5!==0?1:0,35]);}
 for(const t of[0xffffff00,0xffffff00+749,0xffffff00+750,0xffffff00+1500,0xffffff00+4000])cases.push([t,512,1,1,t%2?35:15]);
 const actual=execFileSync(path.join(dir,'check'),[],{input:cases.map(c=>c.join(' ')).join('\n')+'\n',encoding:'utf8',maxBuffer:4*1024*1024}).trim().split('\n').map(s=>s.split(',').map(Number));
 let s=C.roomThermostatBoot(input());
 assert.equal(actual.length,cases.length);
 cases.forEach(([at,adc,ack,valid,t],i)=>{const previous=s.samples;s=C.roomThermostatLoop(s,{adc,ack:!!ack,temperature:valid?t:null},at);const a=actual[i];assert.deepEqual(a.slice(0,5),[s.sampledAt,+s.fan,+s.sensorReady,+s.fan,+(s.samples>previous)],'source state case '+i+' '+JSON.stringify({input:cases[i],actual:a,reference:s}));if(s.reading&&s.samples>previous){assert.equal(a[5],2);assert(Math.abs(a[6]-s.reading.temperature)<1e-6);assert(Math.abs(a[7]-s.reading.target)<1e-6);}});
 console.log('Actual Arduino sketch parity snapshots:',cases.length);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
