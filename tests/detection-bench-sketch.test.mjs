import test from'node:test';import assert from'node:assert/strict';import{createRequire}from'node:module';import{readFileSync,writeFileSync,mkdtempSync,rmSync}from'node:fs';import{tmpdir}from'node:os';import{join,resolve}from'node:path';import{execFileSync}from'node:child_process';import ts from'typescript';const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);const r=require('../src/data/detection-bench-runtime.ts');
test('unchanged downloadable sketch and reference controller agree with interrupts inside both blocking reads',()=>{const dir=mkdtempSync(join(tmpdir(),'atlas-detection-parity-'));try{writeFileSync(join(dir,'Wire.h'),'#pragma once\n');writeFileSync(join(dir,'Adafruit_PN532.h'),`#pragma once
struct Adafruit_PN532 {Adafruit_PN532(int,int){}void begin(){}int getFirmwareVersion(){return readerOkay;}bool SAMConfig(){return readerOkay;}bool setPassiveActivationRetries(int){return readerOkay;}bool readPassiveTargetID(int,uint8_t* uid,uint8_t* count,int timeout){bool found=tagChoice==1||tagChoice==2;advanceUs(found?18000:timeout*1000);if(found){const uint8_t a[]={4,42,129,197,23,107,128},b[]={4,125,226,51,138,17,128};for(int i=0;i<7;i++)uid[i]=tagChoice==1?a[i]:b[i];*count=7;}return found;}};
`);
const preamble=`#include <cstdint>
#include <iostream>
#include <sstream>
#include <iomanip>
#include <vector>
#include <string>
#include <algorithm>
using byte=uint8_t;
#define INPUT 0
#define OUTPUT 1
#define HIGH 1
#define LOW 0
#define FALLING 2
#define HEX 16
#define PN532_MIFARE_ISO14443A 0
#define F(s) s
uint64_t clockUs=0;bool readerOkay=true,irqEnabled=true;int tagChoice=0;unsigned long echoValue=0;void(*isr)()=nullptr;
struct Edge{uint64_t at;int count;};std::vector<Edge> events;
void advanceUs(uint64_t delta){const auto end=clockUs+delta;while(!events.empty()&&events.front().at<=end){const auto e=events.front();events.erase(events.begin());clockUs=e.at;if(irqEnabled&&isr)for(int i=0;i<e.count;i++)isr();}clockUs=end;}
unsigned long millis(){return clockUs/1000;}void pinMode(int,int){}void digitalWrite(int,int){}int digitalPinToInterrupt(int p){return p;}void attachInterrupt(int,void(*f)(),int){isr=f;}void noInterrupts(){irqEnabled=false;}void interrupts(){irqEnabled=true;}void delayMicroseconds(int n){advanceUs(n);}unsigned long pulseIn(int,int,unsigned long timeout){advanceUs(echoValue?echoValue:timeout);return echoValue;}
struct SerialMock{std::string out;void begin(int){}void print(const char* s){out+=s;}void print(char c){out+=c;}template<class T>void print(T v){out+=std::to_string(v);}void print(uint8_t v,int){std::ostringstream s;s<<std::uppercase<<std::hex<<int(v);out+=s.str();}void println(){out+='\\n';}void println(const char* s){out+=s;out+='\\n';}}Serial;
`;
writeFileSync(join(dir,'main.cpp'),preamble+'\n#include '+JSON.stringify(resolve('public/project-files/detection_bench.ino'))+`\nint main(){int okay;std::cin>>okay;readerOkay=okay;setup();Serial.out.clear();uint64_t at;int before,trigger,echo,tag;while(std::cin>>at>>echoValue>>tagChoice>>before>>trigger>>echo>>tag){advanceUs(at-1-clockUs);for(int i=0;i<before;i++)motionEdge();events={{at+5,trigger},{at+10+(echoValue?echoValue:13000)/2,echo}};if(readerReady)events.push_back({at+10+(echoValue?echoValue:13000)+9000,tag});std::sort(events.begin(),events.end(),[](const Edge&a,const Edge&b){return a.at<b.at;});advanceUs(1);loop();std::cout<<clockUs<<"|"<<radarEdges<<"|"<<Serial.out;Serial.out.clear();}}\n`);
execFileSync('/usr/bin/clang++',['-std=c++17','-I',dir,join(dir,'main.cpp'),'-o',join(dir,'check')],{encoding:'utf8'});
const cases=[[40,2332,'A',3,1,2,3],[80,4665,'B',4,2,3,4],[null,0,'none',0,4,5,6],[3,175,'plain',1,1,7,8],[220,12828,'A',65535,2,9,10],[300,0,'none',3,11,12,13]];
for(const ready of[true,false]){const input=[Number(ready),...cases.map(([range,echo,tag,b,t,e,f],i)=>[(i+1)*1000000,echo,['none','A','B','plain'].indexOf(tag),b,t,e,f].join(' '))].join('\n')+'\n',actual=execFileSync(join(dir,'check'),[],{input,encoding:'utf8'}).trim().split('\n');let state=r.detectionInputs(r.detectionStart(r.detectionPower(r.detectionInitial(true),true)),{readerAvailable:ready});state=r.detectionStart(state);const expected=cases.map(([range,echo,tag,b,t,e,f],i)=>{const at=(i+1)*1000000;state=r.detectionAdvance(state,(at-1-state.clockUs)/1000);state=r.detectionInputs(state,{range,tag});assert.equal(r.detectionEchoUs(state),echo);state=r.detectionEdgeBurst(state,b);state=r.detectionAdvance(state,.001);const points=[[at+5,t],[at+10+(echo||13000)/2,e],...(ready?[[at+10+(echo||13000)+9000,f]]:[])];for(const [time,count]of points){state=r.detectionAdvance(state,(Math.round(time)-state.clockUs)/1000);state=r.detectionEdgeBurst(state,count);}const end=at+10+(echo||13000)+(ready?(tag==='A'||tag==='B'?18000:180000):0);state=r.detectionAdvance(state,(end-state.clockUs)/1000);return `${state.clockUs}|${state.edges}|${r.detectionSerial(state.rows.at(-1))}`;});assert.deepEqual(actual,expected);}
}finally{rmSync(dir,{recursive:true,force:true})}});
