const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
let executable;
function build(){if(executable)return executable;const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-mimic-source-'));
 fs.writeFileSync(path.join(dir,'Servo.h'),`#pragma once
extern void recordServo(int,int);
class Servo { int pin=-1; public: unsigned char attach(int p){pin=p;return 1;} void write(int value){recordServo(pin,value);} };
`);
 const source=fs.readFileSync(path.join(__dirname,'../public/project-files/animatronic_mimic_hand.ino'),'utf8').replace(/\bunsigned long\b/g,'uint32_t');
 const wrapper=`#include <stdint.h>
#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <utility>
using byte=uint8_t;
constexpr int LOW=0,HIGH=1,INPUT_PULLUP=2,A0=14,A1=15,A2=16,A3=17,A4=18;
#define F(s) s
uint32_t simNow=0;bool simPressed=false;std::vector<int> samples[5];size_t offsets[5]={};std::vector<std::pair<int,int>> readLog,writeLog;
uint32_t millis(){return simNow;} int digitalRead(int){return simPressed?LOW:HIGH;}void pinMode(int,int){}
int analogRead(int pin){int i=pin-A0;auto &v=samples[i];int value=v[std::min(offsets[i]++,v.size()-1)];readLog.push_back({i,value});return value;}
void recordServo(int pin,int value){writeLog.push_back({pin,value});}
template<class T> T constrain(T value,T lo,T hi){return std::max(lo,std::min(hi,value));}
long map(long value,long inLo,long inHi,long outLo,long outHi){return (value-inLo)*(outHi-outLo)/(inHi-inLo)+outLo;}
struct SerialStub{uint32_t hash=2166136261u;unsigned count=0;void begin(int){}void print(const char* s){for(;*s;s++){hash^=static_cast<unsigned char>(*s);hash*=16777619u;}}void print(int i){print(std::to_string(i).c_str());}void println(const char* s){print(s);print("\\n");count++;}void println(int i){print(i);print("\\n");count++;}}Serial;
${source}
void emit(){std::cout<<int(state)<<' '<<raw<<' '<<stable<<' '<<changedAt<<' '<<stepAt;for(int v:openReading)std::cout<<' '<<v;for(int v:curledReading)std::cout<<' '<<v;for(int v:angle)std::cout<<' '<<v;std::cout<<' '<<Serial.count<<' '<<Serial.hash<<' '<<readLog.size();for(auto p:readLog)std::cout<<' '<<p.first<<' '<<p.second;std::cout<<' '<<writeLog.size();for(auto p:writeLog)std::cout<<' '<<p.first<<' '<<p.second;std::cout<<'\\n';}
int main(int argc,char**argv){simPressed=argc>1;setup();emit();unsigned long long now;int pressed;while(std::cin>>now>>pressed){simNow=uint32_t(now);simPressed=pressed;readLog.clear();writeLog.clear();for(int i=0;i<5;i++){size_t count;std::cin>>count;samples[i].resize(count);offsets[i]=0;for(int&v:samples[i])std::cin>>v;}loop();emit();}return 0;}
`;
 fs.writeFileSync(path.join(dir,'main.cpp'),wrapper);executable=path.join(dir,'mimic-source');const result=spawnSync('c++',['-std=c++17','-O2','-I',dir,path.join(dir,'main.cpp'),'-o',executable],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);return executable;
}
function parse(line){const values=line.split(' ').map(Number);let i=0;const next=()=>values[i++],stage=['OPEN_CAPTURE','CURL_CAPTURE','LIVE'][next()],raw=!!next(),stable=!!next(),changedAt=next(),stepAt=next(),five=()=>Array.from({length:5},next),open=five(),closed=five(),angle=five(),messageCount=next(),serialHash=next(),pairs=()=>Array.from({length:next()},()=>[next(),next()]),reads=pairs(),writes=pairs();assert.equal(i,values.length);return{stage,raw,stable,changedAt,stepAt,open,closed,angle,messageCount,serialHash,reads,writes};}
function sourceRows(rows,held=false){const input=rows.map(r=>[r.now,Number(r.pressed),...r.adc.flatMap(value=>{const stream=typeof value==='number'?[value]:value;return[stream.length,...stream];})].join(' ')).join('\n')+'\n';const result=spawnSync(build(),held?['held']:[],{input,encoding:'utf8',maxBuffer:64*1024*1024});assert.equal(result.status,0,result.stderr);return result.stdout.trim().split('\n').map(parse);}
function compare(rows,held=false){const ts=require('typescript');if(!require.extensions['.ts'])require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);const core=require('../src/data/mimic-hand-controller.ts'),actual=sourceRows(rows,held);let state=core.mimicControllerSetup(held);const check=(s,row,index)=>{const{messages,...fields}=s;assert.deepEqual(fields,row,'Actual sketch differs at loop '+index);};check(state,actual[0],-1);for(let i=0;i<rows.length;i++){state=core.mimicControllerLoop(state,rows[i]);check(state,actual[i+1],i);}return{rows:rows.length,state};}
module.exports={sourceRows,compare};
if(require.main===module){const rows=[];for(let now=0;now<10000;now+=5)rows.push({now,pressed:now>=100&&now<180||now>=500&&now<580,adc:Array(5).fill(now<400?512:850)});console.log('Actual source parity',compare(rows).rows,'loops');}
