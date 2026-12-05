const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), {execFileSync} = require('node:child_process');
// Compile the actual downloadable sketch. Host unsigned long is 64 bit, so
// spell its AVR uint32 width explicitly; all sketch decisions remain unchanged.
module.exports = function(found, rows) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-tracker-'));
  try {
    fs.writeFileSync(path.join(dir, 'Wire.h'), '#pragma once\n');
    fs.writeFileSync(path.join(dir, 'Servo.h'), '#pragma once\nstruct Servo {int pin=-1,angle=0;void write(int n){angle=n;}void attach(int n){pin=n;}};\n');
    fs.writeFileSync(path.join(dir, 'Adafruit_SHT31.h'), `#pragma once
extern bool testFound;extern float testTemp,testHumidity;extern int weatherCalls;
struct Adafruit_SHT31 {bool begin(int address){if(address!=0x44)throw 1;return testFound;}void readBoth(float* t,float* h){weatherCalls++;*t=testTemp;*h=testHumidity;}};
`);
    const sketch = fs.readFileSync(path.resolve(__dirname, '../public/project-files/dual_axis_solar_tracker.ino'), 'utf8').replace(/unsigned long/g, 'uint32_t');
    const source = `#include <cstdint>
#include <cmath>
#include <iostream>
#include <sstream>
#include <iomanip>
#include <string>
#include <algorithm>
using byte=uint8_t;
constexpr int A0=14,A1=15,A2=16,A3=17;
#define F(x) x
#define constrain(n,a,b) std::max(int(a),std::min(int(b),int(n)))
uint32_t testNow=0;bool testFound=true;float testTemp=27,testHumidity=44;int weatherCalls=0,testAdc[4]={0,0,0,0};std::string reads;
uint32_t millis(){return testNow;}
int analogRead(int p){reads+=std::to_string(p-14);return testAdc[p-14];}
struct SerialStub {std::ostringstream out;void begin(int baud){if(baud!=115200)throw 2;}void print(const char* s){out<<s;}void print(char c){out<<c;}void print(int n){out<<n;}void print(float n,int p){if(std::isnan(n)){out<<"nan";return;}if(n<0){out<<'-';n=-n;}float round=0.5f;for(int i=0;i<p;i++)round/=10.0f;n+=round;uint32_t whole=uint32_t(n);out<<whole;float rest=n-whole;if(p)out<<'.';for(int i=0;i<p;i++){rest*=10.0f;int digit=int(rest);out<<digit;rest-=digit;}}void println(const char* s){out<<s<<'\\n';}void println(float n,int p){print(n,p);out<<'\\n';}} Serial;
` + sketch + `
int main(){int found;std::cin>>found;testFound=bool(found);setup();if(panMotor.pin!=9||tiltMotor.pin!=10||panMotor.angle!=90||tiltMotor.angle!=90)throw 3;std::cout<<Serial.out.str();std::string t,h;
while(std::cin>>testNow>>testAdc[0]>>testAdc[1]>>testAdc[2]>>testAdc[3]>>t>>h){testTemp=std::stof(t);testHumidity=std::stof(h);Serial.out.str("");Serial.out.clear();reads.clear();loop();std::string line=Serial.out.str();if(!line.empty())line.pop_back();std::cout<<pan<<'|'<<tilt<<'|'<<level<<'|'<<panError<<'|'<<tiltError<<'|'<<lastStep<<'|'<<lastReport<<'|'<<weatherCalls<<'|'<<reads<<'|'<<line<<'\\n';}}
`;
    const file = path.join(dir,'check.cpp'), exe = path.join(dir,'check'); fs.writeFileSync(file, source);
    execFileSync('c++',['-std=c++17','-Wall','-Wextra','-Werror','-I',dir,file,'-o',exe]);
    const output=execFileSync(exe,[],{encoding:'utf8',input:`${found?1:0}\n`+rows.map(r=>`${r.now} ${r.light.join(' ')} ${r.temperature} ${r.humidity}`).join('\n')+'\n',maxBuffer:16*1024*1024}).trimEnd().split('\n');
    return {header:output.shift(),rows:output.map(line=>{const a=line.split('|');return{pan:+a[0],tilt:+a[1],level:+a[2],panError:+a[3],tiltError:+a[4],lastStep:+a[5],lastReport:+a[6],weatherCalls:+a[7],reads:a[8],line:a[9]};})};
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
};
