import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import path from'node:path';import os from'node:os';import{execFileSync}from'node:child_process';
const folder=path.resolve('public/project-files/recycling_sorter');
test('exact downloadable sketch reads real register framing, calibrates, drives three routes and rejects bus/timing faults',()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-r82-sketch-'));try{
fs.writeFileSync(path.join(dir,'Arduino.h'),String.raw`#pragma once
#include <stdint.h>
#include <deque>
#include <sstream>
#include <stdexcept>
#define F(x) x
#define LOW 0
#define HIGH 1
#define INPUT_PULLUP 2
extern uint32_t clockMs;extern int pins[20],modes[20];
inline uint32_t millis(){return clockMs;}inline void pinMode(int pin,int mode){modes[pin]=mode;}inline int digitalRead(int pin){return pins[pin];}
struct SerialMock{std::deque<char> input;std::ostringstream output;int capacity=63;void begin(int baud){if(baud!=115200)throw std::runtime_error("baud");}int available(){return int(input.size());}int read(){const char c=input.front();input.pop_front();return c;}int availableForWrite(){return capacity;}template<class T>void print(T v){if(capacity==0)throw std::runtime_error("blocking telemetry");output<<v;}template<class T>void print(T v,int){print(v);}template<class T>void println(T v){print(v);output<<'\n';}};extern SerialMock Serial;
`);
fs.writeFileSync(path.join(dir,'Wire.h'),String.raw`#pragma once
#include <stdint.h>
#include <deque>
struct FakeWire{uint8_t reg=0,registers[256]={};std::deque<uint8_t> input;bool shortRaw=false,busError=false,timeout=false;void begin(){}void setWireTimeout(uint32_t us,bool reset){if(us!=3000||!reset)throw std::runtime_error("timeout configuration");}void clearWireTimeoutFlag(){timeout=false;}bool getWireTimeoutFlag(){return timeout;}void beginTransmission(uint8_t address){if(address!=0x39)throw std::runtime_error("address");}void write(uint8_t value){reg=value;}uint8_t endTransmission(bool){return busError?2:0;}uint8_t requestFrom(uint8_t address,uint8_t count,uint8_t stop){if(address!=0x39||!stop)throw std::runtime_error("transaction");input.clear();const uint8_t actual=shortRaw&&count==8?7:count;for(uint8_t n=0;n<actual;n++)input.push_back(registers[reg+n]);return actual;}int read(){if(input.empty())return-1;const int v=input.front();input.pop_front();return v;}};extern FakeWire Wire;
`);
fs.writeFileSync(path.join(dir,'Servo.h'),String.raw`#pragma once
#include <vector>
struct Pulse{int pin,value;uint32_t time;};extern std::vector<Pulse> pulses;
struct Servo{int pin=-1;void attach(int p,int low,int high){if((p!=9&&p!=10)||low!=544||high!=2400)throw std::runtime_error("servo configuration");pin=p;}void writeMicroseconds(int value){if(value<544||value>2400)throw std::runtime_error("pulse outside bounds");pulses.push_back({pin,value,clockMs});}};
`);
fs.writeFileSync(path.join(dir,'Adafruit_APDS9960.h'),String.raw`#pragma once
#define APDS9960_AGAIN_4X 1
struct Adafruit_APDS9960{bool begin(int integration,int gain){if(integration!=10||gain!=APDS9960_AGAIN_4X)throw std::runtime_error("sensor settings");Wire.registers[0x81]=252;return true;}void enableColor(bool enabled){if(!enabled)Wire.registers[0x93]&=uint8_t(~0x81);else Wire.registers[0x93]|=1;}};
`);
const cpp=String.raw`#include "Arduino.h"
#include "Wire.h"
#include "Servo.h"
#include <iostream>
#include <cmath>
uint32_t clockMs=0;int pins[20],modes[20]={};SerialMock Serial;FakeWire Wire;std::vector<Pulse> pulses;
#include "recycling_sorter.ino"
#define CHECK(condition,message) do{if(!(condition)){std::cerr<<message<<" phase="<<int(state.phase)<<" reason="<<int(state.reason)<<" time="<<clockMs;return 2;}}while(false)
void tick(uint32_t ms=5){clockMs+=ms;loop();}
void command(char c){Serial.input.push_back(c);tick();}
void light(uint16_t r,uint16_t g,uint16_t b,uint16_t clear=3000){const uint16_t values[]={clear,r,g,b};for(int n=0;n<4;n++){Wire.registers[0x94+n*2]=uint8_t(values[n]);Wire.registers[0x95+n*2]=uint8_t(values[n]>>8);}tick();tick();}
int main(){for(int&pin:pins)pin=HIGH;Wire.registers[0x93]=1;setup();for(int pin:{2,3,4,5})CHECK(modes[pin]==INPUT_PULLUP,"receiver pin mode");CHECK(pulses.size()==2,"initial neutral outputs");CHECK(rawCeiling==4018,"integration-specific saturation ceiling");
light(1,2,1);CHECK(hasRaw&&raw.c[0]==1&&raw.c[1]==2&&raw.c[2]==1,"little endian channels");command('w');CHECK(!calibration.ready[WhiteRef],"white accepted before black");command('b');light(600,500,300);command('w');light(66,175,195);command('B');light(102,275,90);command('G');CHECK(calibrated(calibration),"references not learned");
const Calibration saved=calibration;light(100,200,300,4097);CHECK(!freshColour(clockMs),"short-integration clipping accepted below65535");light(65000,65000,65000,65535);CHECK(!freshColour(clockMs),"saturated response used");command('b');CHECK(calibration.ready[WhiteRef]&&calibration.value[WhiteRef].c[0]==saved.value[WhiteRef].c[0],"invalid capture replaced references");
light(66,175,195);Wire.registers[0x93]=0x81;tick();tick();CHECK(!hasRaw,"analog saturation flag accepted");light(66,175,195);CHECK(freshColour(clockMs),"analog saturation did not recover");Wire.shortRaw=true;tick();tick();CHECK(!hasRaw,"short I2C frame accepted");Wire.shortRaw=false;light(66,175,195);CHECK(freshColour(clockMs),"read did not recover");Wire.registers[0x93]=0;for(int n=0;n<42;n++)tick();CHECK(!freshColour(clockMs),"stale sensor data accepted");Wire.registers[0x93]=1;
const uint16_t tags[3][3]={{66,175,195},{102,275,90},{480,100,15}};Serial.capacity=0;pulses.clear();command('a');
for(int route=0;route<3;route++){light(tags[route][0],tags[route][1],tags[route][2]);command('s');bool done=false;for(int n=0;n<2500;n++){pins[2]=n>=2&&n<18?LOW:HIGH;for(int k=0;k<3;k++)pins[3+k]=HIGH;if(state.phase==Confirming&&state.elapsed>=40&&state.elapsed<55)pins[3+route]=LOW;tick();CHECK(state.phase!=Fault,"valid route faulted");if(state.phase==Complete){done=true;break;}}CHECK(done&&state.route==route&&state.confirmed==uint32_t(route+1)&&state.rewards==uint32_t(route==0?1:2),"route/exit/point mismatch");CHECK(near(holdEstimate,0)&&near(swivelEstimate,0),"mechanism not homed");}
for(size_t n=2;n<pulses.size();n++){const Pulse&p=pulses[n],&before=pulses[n-2];if(p.pin==before.pin){const float maximum=1856.f/180*60*(p.time-before.time)/1000+1.1f;CHECK(std::abs(p.value-before.value)<=maximum,"unbounded pulse slew");}}
// A failed bus during a new colour measurement must not route stale data.
light(66,175,195);command('s');for(int n=0;n<160;n++){pins[2]=n>=2&&n<18?LOW:HIGH;if(n==20)Wire.busError=true;tick();if(state.phase==Fault)break;}CHECK(state.phase==Fault&&state.reason==ColourLost&&state.rewards==2,"I2C failure did not stop reading");Wire.busError=false;command('r');pins[2]=HIGH;command('s');tick(15);CHECK(!operatorChecked&&missedDeadline&&state.phase==Fault&&state.rewards==2,"sampling gap invented a passage");
command('r');command('a');pins[2]=HIGH;for(int k=0;k<3;k++)pins[3+k]=HIGH;lastTick=clockMs=0xfffffff5U;lastPoll=clockMs;rawAt=clockMs;tick();tick();tick();CHECK(!missedDeadline&&operatorChecked,"millis rollover caused a false deadline fault");
std::cout<<"PASS exact sketch: raw I2C framing/freshness/saturation, references, three routes, nonblocking telemetry, pulse slew, bus loss, deadline and rollover\n";return 0;}
`;
fs.writeFileSync(path.join(dir,'main.cpp'),cpp);const binary=path.join(dir,'check');execFileSync('/usr/bin/clang++',['-std=c++11','-Wall','-Wextra','-Werror','-I',dir,'-I',folder,path.join(dir,'main.cpp'),'-o',binary],{encoding:'utf8'});const result=execFileSync(binary,[],{encoding:'utf8'});assert(result.includes('PASS exact sketch'));console.log(result.trim());
}finally{fs.rmSync(dir,{recursive:true,force:true});}});
test('download archive contains the exact compiled source files and full instructions',()=>{const result=execFileSync('python3',['-c',String.raw`from pathlib import Path
from zipfile import ZipFile
root=Path('public/project-files')
with ZipFile(root/'recycling_sorter.zip') as z:
 names=('recycling_sorter.ino','R82Control.h','R82Calibration.h','README.txt')
 assert set(z.namelist())=={'recycling_sorter/'+n for n in names}
 for n in names: assert z.read('recycling_sorter/'+n)==(root/'recycling_sorter'/n).read_bytes(),n
print('exact source archive verified')`],{encoding:'utf8'});assert(result.includes('verified'));});
