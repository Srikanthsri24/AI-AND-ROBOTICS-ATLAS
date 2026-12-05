import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import os from'node:os';import path from'node:path';import{spawnSync}from'node:child_process';import{createRequire}from'node:module';const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);const d=require('../src/data/scope-capture-controller.ts');
test('loop reference matches the downloadable Arduino sketch on capture, TIME, HOLD and source changes',()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'scope-host-'));try{for(const file of['Wire.h','Adafruit_GFX.h','Adafruit_SSD1306.h'])fs.writeFileSync(path.join(dir,file),'#pragma once\n');const ino=path.resolve('public/project-files/wearable_scope.ino');const source=`
#include <cstdint>
#include <iostream>
#include <array>
using byte=unsigned char;
constexpr int LOW=0,INPUT_PULLUP=2,OUTPUT=1,SSD1306_BLACK=0,SSD1306_WHITE=1,SSD1306_SWITCHCAPVCC=2;
constexpr int COM1A0=6,WGM12=3,CS11=1,CS10=0;
#define _BV(x) (1<<(x))
#define F(x) x
unsigned char TCCR1B=0,TCCR1A=0;unsigned int TCNT1=0,OCR1A=0;
unsigned long clockUs=0,clockMs=0;bool timeDown=false,holdDown=false;unsigned int conversion=0;
unsigned long micros(){return clockUs;}unsigned long millis(){return clockMs;}
void delay(unsigned long){}void pinMode(byte,int){}int digitalRead(byte p){return (p==2?timeDown:holdDown)?LOW:1;}unsigned int analogRead(int){return conversion;}constexpr int A0=14;
struct SerialMock{void begin(int){}void println(const char*){}}Serial;
struct WireMock{byte address=0;void begin(){}void beginTransmission(byte a){address=a;}int endTransmission(){return address==0x3D?0:4;}}Wire;
std::array<int,128> shown{};
struct Adafruit_SSD1306{int resetPin;Adafruit_SSD1306(int,int,WireMock*,int reset):resetPin(reset){}bool begin(int,byte){return true;}void clearDisplay(){}void fillRect(int,int,int,int,int){}void setCursor(int,int){}void setTextSize(int){}void setTextColor(int){}void print(const char*){}void print(unsigned int){}void drawPixel(int,int,int){}void drawLine(int x0,int y0,int x1,int y1,int){shown[x0]=y0;shown[x1]=y1;}void display(){}};
#include "${ino}"
void emit(){std::cout<<"["<<intervalUs<<","<<lastIntervalUs<<","<<hold<<","<<hasFrame<<","<<int(sampleIndex)<<","<<nextSampleUs<<",[";if(hasFrame)for(int i=0;i<128;i++){if(i)std::cout<<",";std::cout<<shown[i];}std::cout<<"]]\\n";}
int main(){setup();if(oled.resetPin!=4||OCR1A!=12499||TCCR1A!=64||TCCR1B!=11||Wire.address!=0x3D)return 9;for(int ms=0;ms<=1900;ms++){clockMs=ms;clockUs=ms*1000;timeDown=(ms>=260&&ms<320)||(ms>=1000&&ms<1060);holdDown=(ms>=900&&ms<960)||(ms>=1100&&ms<1160);conversion=ms<1250?((ms/50)%2?1023:0):204;loop();if(ms==0||ms==254||ms==288||ms==800||ms==930||ms==1040||ms==1128||ms==1640||ms==1900)emit();}return 0;}
`;fs.writeFileSync(path.join(dir,'host.cpp'),source);const compile=spawnSync('clang++',['-std=c++17','-I',dir,path.join(dir,'host.cpp'),'-o',path.join(dir,'host')],{encoding:'utf8'});assert.equal(compile.status,0,compile.stderr);const run=spawnSync(path.join(dir,'host'),[],{encoding:'utf8'});assert.equal(run.status,0,run.stderr);let s=d.scopeCaptureInitial();const expected=[];for(let ms=0;ms<=1900;ms++){s=d.scopeCaptureLoop(s,{nowUs:ms*1000,nowMs:ms,timeLow:ms>=260&&ms<320||ms>=1000&&ms<1060,holdLow:ms>=900&&ms<960||ms>=1100&&ms<1160,adc:ms<1250?d.scopeSquareAdc(ms*1000):204});if([0,254,288,800,930,1040,1128,1640,1900].includes(ms))expected.push([s.intervalUs,s.lastIntervalUs,Number(s.hold),Number(s.hasFrame),s.index,s.nextSampleUs,s.pixels]);}const actual=run.stdout.trim().split('\n').map(s=>JSON.parse(s));assert.deepEqual(actual,expected);}finally{fs.rmSync(dir,{recursive:true,force:true});}});
