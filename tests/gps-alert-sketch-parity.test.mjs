import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {execFileSync} from 'node:child_process';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const {gpsAlertProgram}=require('../src/data/gps-alert.ts'),{gpsAlertInitial,gpsAlertLoop}=require('../src/data/gps-alert-controller.ts');
test('compiled downloadable sketch and browser controller agree on real input sequences',()=>{
 const dir=mkdtempSync(join(tmpdir(),'atlas-gps-parity-'));
 try{
  writeFileSync(join(dir,'SoftwareSerial.h'),'#pragma once\nstruct SoftwareSerial {SoftwareSerial(int,int){}};\n');
  writeFileSync(join(dir,'Adafruit_GPS.h'),`#pragma once
#define PMTK_SET_NMEA_OUTPUT_RMCONLY "rmc"
#define PMTK_SET_NMEA_UPDATE_1HZ "1hz"
struct Adafruit_GPS {bool fix=false,received=false,parsed=true;float latitudeDegrees=0,longitudeDegrees=0;Adafruit_GPS(SoftwareSerial*){}void begin(int){}void sendCommand(const char*){}void read(){}bool newNMEAreceived(){return received;}char* lastNMEA(){return nullptr;}bool parse(char*){received=false;return parsed;}};
`);
  const preamble=`#include <cstdint>
#include <iostream>
#include <sstream>
#include <iomanip>
#include <string>
using byte=unsigned char;
#define INPUT_PULLUP 2
#define OUTPUT 1
#define LOW 0
#define F(x) x
uint32_t clockNow=0;bool button=false,lamp=false;unsigned long millis(){return clockNow;}void pinMode(int,int){}int digitalRead(int){return button?0:1;}void digitalWrite(int,bool v){lamp=v;}
struct SerialMock {std::string out;char incoming=0;void begin(int){}int available(){return incoming!=0;}char read(){char c=incoming;incoming=0;return c;}void print(const char* s){out+=s;}void print(char c){out+=c;}void print(float v,int digits){std::ostringstream s;s<<std::fixed<<std::setprecision(digits)<<v;out+=s.str();}void println(const char* s){out+=s;out+='|';}void println(float v,int n){print(v,n);out+='|';}} Serial;
`;
  // Arduino AVR unsigned long is uint32; host C++ unsigned long is 64-bit.
  const sketch=gpsAlertProgram.source.replaceAll('unsigned long','uint32_t');
  writeFileSync(join(dir,'main.cpp'),preamble+sketch+`
int main(){setup();Serial.out.clear();unsigned long long t;int pressed,ack,received,parsed,hasFix;float lat,lon;while(std::cin>>t>>pressed>>ack>>received>>parsed>>hasFix>>lat>>lon){clockNow=uint32_t(t);button=pressed;Serial.incoming=ack?'a':0;gps.received=received;gps.parsed=parsed;gps.fix=hasFix;gps.latitudeDegrees=lat;gps.longitudeDegrees=lon;loop();std::cout<<down<<","<<consumed<<","<<active<<","<<valid<<","<<began<<","<<fixAt<<","<<reported<<","<<lamp<<";"<<Serial.out<<"\\n";Serial.out.clear();}}
`);
  execFileSync('/usr/bin/clang++',['-std=c++17','-I',dir,join(dir,'main.cpp'),'-o',join(dir,'check')],{encoding:'utf8'});
  const cases=[
   [0,1,0,0,1,0,0,0],[649,1,0,0,1,0,0,0],[650,1,0,0,1,0,0,0],
   [1000,0,0,1,1,1,12.25,77.5],[1650,0,0,0,1,0,0,0],
   [2650,0,0,1,0,0,0,0],[3650,0,0,0,1,0,0,0],[4650,0,0,0,1,0,0,0],
   [5000,1,0,0,1,0,0,0],[5650,1,1,1,1,0,0,0],
   [6650,1,1,0,1,0,0,0],[7000,0,0,0,1,0,0,0],
   [0xffffff00,1,0,1,1,1,12.25,77.5],[0xffffff00+649,1,0,0,1,0,0,0],[0xffffff00+650,1,0,0,1,0,0,0],[0xffffff00+1650,1,0,0,1,0,0,0],
  ];
  const actual=execFileSync(join(dir,'check'),[],{input:cases.map(c=>c.join(' ')).join('\n')+'\n',encoding:'utf8'}).trim().split('\n');
  let state=gpsAlertInitial();const expected=cases.map(([time,pressed,ack,received,parsed,fix,latitude,longitude])=>{const r=gpsAlertLoop(state,{pressed:!!pressed,serialByte:ack?'a':undefined,sentence:received?{parsed:!!parsed,fix:!!fix,latitude,longitude}:undefined},time);state=r.state;return [state.down,state.consumed,state.active,state.valid,state.began,state.fixAt,state.reported,r.lamp].map(Number).join(',')+';'+r.messages.map(m=>m+'|').join('');});
  assert.deepEqual(actual,expected);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
