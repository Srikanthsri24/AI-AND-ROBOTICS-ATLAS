const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
// Compile the actual downloadable diagnostic with host Arduino IO. This checks
// its logic and source syntax, not the AVR core/toolchain or physical hardware.
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-parking-diagnostic-'));
try{
 const sketch=fs.readFileSync(path.resolve(__dirname,'../public/project-files/parking_sonar_calibration.ino'),'utf8');
 const shim=`#include <cstdint>
#include <iostream>
#include <string>
#include <cassert>
using byte=uint8_t;
constexpr int A0=14,A1=15,A2=16,A3=17,A4=18,A5=19,LOW=0,HIGH=1,INPUT=0,OUTPUT=1;
int levels[30]={},modes[30]={},measurements=0;unsigned long clockUs=0,raised[3]={};
bool isMotor(int p){return p==3||p==5||p==4||p==7||p==8||p==11||p==12;}
void pinMode(int p,int m){modes[p]=m;}
void digitalWrite(int p,int v){assert(!isMotor(p)||v==LOW);levels[p]=v;if(p>=14&&p<=18&&p%2==0){int s=(p-14)/2;if(v==HIGH)raised[s]=clockUs;else if(raised[s])assert(clockUs-raised[s]==10);}}
void delayMicroseconds(unsigned long us){clockUs+=us;}
void delay(unsigned long ms){assert(ms==60);clockUs+=ms*1000;}
unsigned long pulseIn(int p,int level,int timeout){assert(p==15+2*measurements);assert(level==HIGH&&timeout==13000);assert(levels[p-1]==LOW);return measurements++==0?1160:measurements==2?2320:0;}
struct SerialStub{std::string output;void begin(int n){assert(n==115200);}void print(const char* p){output+=p;}void print(unsigned long n){output+=std::to_string(n);}void println(const char* p){output+=p;output+='\\n';}}Serial;
`;
 const main=`
int main(){setup();assert(levels[12]==LOW&&modes[12]==OUTPUT);for(int i=0;i<3;i++)loop();assert(measurements==3);for(int p:{3,5,4,7,8,11,12})assert(levels[p]==LOW&&modes[p]==OUTPUT);assert(sensor==0);std::cout<<Serial.output;}
`;
 fs.writeFileSync(path.join(dir,'diagnostic.cpp'),shim+sketch+main);execFileSync('c++',['-std=c++17','-O2',path.join(dir,'diagnostic.cpp'),'-o',path.join(dir,'diagnostic')],{stdio:'pipe'});
 const output=execFileSync(path.join(dir,'diagnostic'),{encoding:'utf8'});assert.equal(output,'Right curb: 20 cm\nFront: 40 cm\nRear: No echo\n');console.log('Actual diagnostic: source compiles, 3 sensor channels/10 µs pulses/13 ms timeouts/115200 baud and motor disable PASS');
}finally{fs.rmSync(dir,{recursive:true,force:true});}
