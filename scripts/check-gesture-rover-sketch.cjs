const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
module.exports=function checkGestureSketch(scenarios,folder=path.resolve(__dirname,'../public/project-files')){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-gesture-firmware-'));
 try{
 fs.writeFileSync(path.join(tmp,'Wire.h'),'#pragma once\n');
 const prelude=`#include <cassert>
#include <cstdint>
#include <iostream>
#include <iomanip>
#include <string>
#include <vector>
#include <algorithm>
using byte=uint8_t;
#define F(x) x
#define PI 3.1415926535897932384626433832795f
enum{LOW=0,HIGH=1,INPUT=0,OUTPUT=1,INPUT_PULLUP=2};
template<class T>T min(T a,T b){return std::min(a,b);}template<class T>T max(T a,T b){return std::max(a,b);}
struct Frame{int x,y,z,fault,enable;};std::vector<Frame> bootFrames;Frame live;bool inSetup=true,wake=true,rangeOk=true;size_t indexFrame=0;unsigned long timeMs=0;int reads=0,stbyLows=0,wakeWrites=0,rangeWrites=0,modes[20]={},digitalPins[20]={},pwms[20]={};
Frame input(){if(!inSetup)return live;assert(indexFrame<bootFrames.size());return bootFrames[indexFrame];}
unsigned long millis(){return timeMs;}void delay(int ms){timeMs+=ms;}
void pinMode(int p,int m){modes[p]=m;}int digitalRead(int p){assert(p==2);return input().enable?LOW:HIGH;}
void digitalWrite(int p,int v){assert(p==12||p==4||p==7||p==8||p==11);digitalPins[p]=v;if(p==12&&v==LOW)stbyLows++;}
void analogWrite(int p,int v){assert((p==5||p==6)&&(v==0||v==105));pwms[p]=v;}
struct WireStub{std::vector<int> tx,rx;size_t at=0;void begin(){}void setWireTimeout(int us,bool reset){assert(us==3000&&reset);}void beginTransmission(int addr){assert(addr==0x68);tx.clear();}void write(int v){tx.push_back(v);}int endTransmission(bool stop=true){if(tx[0]==0x6B){assert(stop&&tx.size()==2&&tx[1]==0);wakeWrites++;return wake?0:1;}if(tx[0]==0x1C){assert(wake&&stop&&tx.size()==2&&tx[1]==0);rangeWrites++;return rangeOk?0:1;}assert(tx.size()==1&&tx[0]==0x3B&&!stop);reads++;if(input().fault==1){if(inSetup)indexFrame++;return 2;}return 0;}int requestFrom(int addr,byte count){assert(addr==0x68&&count==6);Frame f=input();if(inSetup)indexFrame++;if(f.fault==2)return 0;rx.clear();for(int value:{f.x,f.y,f.z}){uint16_t word=static_cast<uint16_t>(value);rx.push_back(word>>8);rx.push_back(word&255);}at=0;return 6;}int read(){assert(at<rx.size());return rx[at++];}}Wire;
struct SerialStub{std::string text;void begin(int baud){assert(baud==115200);}void print(const char*s){text+=s;}void print(char c){text+=c;}void print(float value,int digits){assert(digits==1);if(value<0){text+='-';value=-value;}value+=.05f;unsigned int whole=static_cast<unsigned int>(value),digit=static_cast<unsigned int>((value-whole)*10.0f);text+=std::to_string(whole)+'.'+std::to_string(digit);}void println(const char*s){text+=s;text+="\\r\\n";}}Serial;
`;
 const main=`
void dump(){std::cout<<calibrated<<'|'<<std::setprecision(9)<<pitchZero<<'|'<<rollZero<<'|'<<timeMs<<'|'<<reads<<'|'<<stbyLows;for(int p:{4,7,8,11,12})std::cout<<'|'<<digitalPins[p];std::cout<<'|'<<pwms[5]<<'|'<<pwms[6]<<'|';for(unsigned char c:Serial.text)std::cout<<int(c)<<',';std::cout<<'\\n';Serial.text.clear();}
int main(){int w,range,n;std::cin>>w>>range>>n;wake=w;rangeOk=range;for(int i=0;i<n;i++){Frame f;std::cin>>f.x>>f.y>>f.z>>f.fault>>f.enable;bootFrames.push_back(f);}setup();assert(wakeWrites==1&&rangeWrites==int(wake));assert(modes[2]==INPUT_PULLUP);for(int p:{12,5,6,4,7,8,11})assert(modes[p]==OUTPUT);dump();inSetup=false;std::cin>>n;for(int i=0;i<n;i++){std::cin>>live.x>>live.y>>live.z>>live.fault>>live.enable;loop();dump();}}
`;
 const file=path.join(tmp,'gesture.cpp'),exe=path.join(tmp,'gesture');fs.writeFileSync(file,prelude+fs.readFileSync(path.join(folder,'gesture_rover.ino'),'utf8')+main);
 execFileSync('clang++',['-std=c++17','-Wall','-Wextra','-Werror','-ffp-contract=off','-I',tmp,file,'-o',exe]);
 const pack=s=>[s.frame.x,s.frame.y,s.frame.z,{none:0,nack:1,short:2}[s.frame.fault],Number(s.enable)].join(' ');
 return scenarios.map(s=>{const input=[Number(s.wake!==false),Number(s.range!==false),s.boot.length,s.boot.map(pack).join('\n'),s.steps.length,s.steps.map(pack).join('\n')].join('\n');return execFileSync(exe,[],{encoding:'utf8',input}).trim().split('\n').map(row=>{const c=row.split('|'),serial=c[13].split(',').filter(Boolean).map(Number).map(n=>String.fromCharCode(n)).join('');return{calibrated:c[0]==='1',pitchZero:+c[1],rollZero:+c[2],clockMs:+c[3],reads:+c[4],driveChanges:+c[5],pins:{d4:c[6]==='1',d7:c[7]==='1',d8:c[8]==='1',d11:c[9]==='1',d12:c[10]==='1',pwm5:+c[11],pwm6:+c[12]},serial:serial||null};});});
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
};
