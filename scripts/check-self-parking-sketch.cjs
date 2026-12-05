const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
// Run the actual downloadable sketch under host IO. Match AVR's 32-bit unsigned
// long width; the supplied sample latency advances millis() during pulseIn().
module.exports=function(initialPressed,rows){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-parking-'));try{
 const sketch=fs.readFileSync(path.resolve(__dirname,'../public/project-files/automatic_self_parking.ino'),'utf8').replace(/unsigned long/g,'uint32_t');
 const shim=`#include <cstdint>
#include <iostream>
#include <string>
#include <cstdlib>
using byte=uint8_t;using __FlashStringHelper=char;
constexpr int A0=14,A1=15,A2=16,A3=17,A4=18,A5=19,LOW=0,HIGH=1,INPUT=0,OUTPUT=1,INPUT_PULLUP=2;
#define F(x) x
uint32_t testNow=0,latency=0;bool testPressed=false;uint32_t echoes[3]={0,0,0};int pins[30]={0},pwm[30]={0},sampled=-1;
uint32_t millis(){return testNow;}void pinMode(int,int){}int digitalRead(int p){if(p!=2)throw 1;return testPressed?LOW:HIGH;}void digitalWrite(int p,int v){pins[p]=v;}void analogWrite(int p,int v){pwm[p]=v;}void delayMicroseconds(int us){if(us!=10)throw 2;}
uint32_t pulseIn(int pin,int level,int timeout){if(level!=HIGH||timeout!=13000)throw 3;sampled=(pin-15)/2;if(pin!=15+2*sampled||sampled<0||sampled>2)throw 4;testNow+=latency;return echoes[sampled];}
struct SerialStub{std::string line;void begin(int n){if(n!=115200)throw 5;}void println(const char* s){if(!line.empty())line+='~';line+=s;}}Serial;
`;
 const main=`
int main(){int initial;std::cin>>initial;testPressed=bool(initial);setup();std::cout<<Serial.line<<'\\n';int pressed;while(std::cin>>testNow>>pressed>>echoes[0]>>echoes[1]>>echoes[2]>>latency){testPressed=bool(pressed);sampled=-1;Serial.line.clear();loop();int l=pins[A1_PIN]?pwm[PWMA]:pins[A2_PIN]?-pwm[PWMA]:0,r=pins[B1_PIN]?pwm[PWMB]:pins[B2_PIN]?-pwm[PWMB]:0;
std::cout<<int(phase)<<'|'<<range[0]<<'|'<<range[1]<<'|'<<range[2]<<'|'<<sawCurb<<'|'<<gapOpen<<'|'<<waitingAtEdge<<'|'<<rawPressed<<'|'<<stablePressed<<'|'<<scanAt<<'|'<<gapAt<<'|'<<candidateAt<<'|'<<phaseAt<<'|'<<lastPing<<'|'<<buttonChangedAt<<'|'<<int(nextSensor)<<'|'<<l<<'|'<<r<<'|'<<pins[STBY]<<'|'<<sampled<<'|'<<testNow<<'|'<<Serial.line<<'\\n';}}
`;
 const file=path.join(dir,'check.cpp'),exe=path.join(dir,'check');fs.writeFileSync(file,shim+sketch+main);execFileSync('c++',['-std=c++17','-Wall','-Wextra','-Werror',file,'-o',exe]);
 const result=execFileSync(exe,[],{encoding:'utf8',input:`${initialPressed?1:0}\n`+rows.map(r=>`${r.now} ${r.pressed?1:0} ${r.echoUs.join(' ')} ${r.pingElapsedMs??0}`).join('\n')+'\n',maxBuffer:32*1024*1024}).trimEnd().split('\n');return{header:result.shift(),rows:result.map(line=>{const a=line.split('|'),n=a.slice(0,21).map(Number);return{phase:['IDLE','SCAN','ARC_IN','ARC_OUT','CENTER'][n[0]],range:n.slice(1,4),sawCurb:!!n[4],gapOpen:!!n[5],waitingAtEdge:!!n[6],rawPressed:!!n[7],stablePressed:!!n[8],scanAt:n[9],gapAt:n[10],candidateAt:n[11],phaseAt:n[12],lastPing:n[13],buttonChangedAt:n[14],nextSensor:n[15],left:n[16],right:n[17],standby:!!n[18],sampled:n[19]<0?null:n[19],clock:n[20],line:a[21].replaceAll('~','\n')};})};
 }finally{fs.rmSync(dir,{recursive:true,force:true});}};
