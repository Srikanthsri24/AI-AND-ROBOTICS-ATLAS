const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
let executable;
function build(){if(executable)return executable;const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-ble-arm-source-'));
 fs.writeFileSync(path.join(dir,'Wire.h'),'#pragma once\n');
 fs.writeFileSync(path.join(dir,'SoftwareSerial.h'),`#pragma once
extern int nextByte,lastRead;class SoftwareSerial{public:SoftwareSerial(int rx,int tx){if(rx!=2||tx!=3)std::abort();}void begin(int baud){if(baud!=9600)std::abort();}int available(){return nextByte>=0;}int read(){lastRead=nextByte;nextByte=-1;return lastRead;}};
`);
 fs.writeFileSync(path.join(dir,'Adafruit_PWMServoDriver.h'),`#pragma once
extern bool driverFound;extern std::vector<std::pair<int,int>> writes;
class Adafruit_PWMServoDriver{public:Adafruit_PWMServoDriver(int address){if(address!=0x40)std::abort();}bool begin(){return driverFound;}void setPWMFreq(float hz){if(hz!=50)std::abort();}void setPWM(int ch,int on,int off){if(on!=0||off!=4096)std::abort();writes.push_back({ch,0});}void writeMicroseconds(int ch,int us){writes.push_back({ch,us});}};
`);
 const source=fs.readFileSync(path.join(__dirname,'../public/project-files/bluetooth_robotic_arm.ino'),'utf8').replace(/\bunsigned long\b/g,'uint32_t');
 const wrapper=`#include <stdint.h>
#include <cstdlib>
#include <iostream>
#include <string>
#include <vector>
#include <utility>
#include <algorithm>
using byte=uint8_t;uint32_t simNow=0;int nextByte=-1,lastRead=-1;bool driverFound=true,halted=false;std::vector<std::pair<int,int>> writes;
#define F(s) s
uint32_t millis(){return simNow;}template<class T>T constrain(T v,T a,T b){return std::max(a,std::min(b,v));}
struct Halt{};void delay(int){throw Halt{};}
struct SerialStub{uint32_t hash=2166136261u;unsigned count=0;void begin(int baud){if(baud!=115200)std::abort();}void print(const char*s){for(;*s;s++){hash^=static_cast<unsigned char>(*s);hash*=16777619u;}}void println(const char*s){print(s);print("\\r\\n");count++;}void println(char c){char s[2]={c,0};println(s);}}Serial;
${source}
void emit(){std::cout<<halted<<' '<<armed<<' '<<movedAt;for(int v:target)std::cout<<' '<<v;for(int v:current)std::cout<<' '<<v;std::cout<<' '<<Serial.count<<' '<<Serial.hash<<' '<<lastRead<<' '<<writes.size();for(auto w:writes)std::cout<<' '<<w.first<<' '<<w.second;std::cout<<'\\n';}
int main(int argc,char**argv){driverFound=argc==1;try{setup();}catch(Halt&){halted=true;}emit();unsigned long long now;int key;while(std::cin>>now>>key){simNow=uint32_t(now);nextByte=key;lastRead=-1;writes.clear();if(!halted)loop();emit();}return 0;}
`;
 fs.writeFileSync(path.join(dir,'main.cpp'),wrapper);executable=path.join(dir,'ble-arm-source');const result=spawnSync('c++',['-std=c++17','-O2','-I',dir,path.join(dir,'main.cpp'),'-o',executable],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);return executable;
}
function parse(line){const v=line.split(' ').map(Number);let i=0;const next=()=>v[i++],six=()=>Array.from({length:6},next),halted=!!next(),armed=!!next(),movedAt=next(),target=six(),current=six(),messageCount=next(),serialHash=next(),read=next(),writes=Array.from({length:next()},()=>({channel:next(),pulseUs:next()}));assert.equal(i,v.length);return{halted,armed,movedAt,target,current,received:read<0?null:read,writes,messageCount,serialHash};}
function sourceRows(rows,found=true){const input=rows.map(r=>[r.now,r.byte??-1].join(' ')).join('\n')+'\n',result=spawnSync(build(),found?[]:['missing'],{input,encoding:'utf8',maxBuffer:32*1024*1024});assert.equal(result.status,0,result.stderr);return result.stdout.trim().split('\n').map(parse);}
function compare(rows,found=true){const ts=require('typescript');if(!require.extensions['.ts'])require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);const c=require('../src/data/ble-arm-controller.ts'),actual=sourceRows(rows,found);let s=c.bleArmControllerSetup(found);function check(index){const{messages,...rest}=s;assert.deepEqual(rest,actual[index+1],'Actual BLE arm sketch differs at loop '+index);}check(-1);rows.forEach((r,i)=>{s=c.bleArmControllerLoop(s,r.now,r.byte??null);check(i);});return{rows:rows.length,state:s};}
module.exports={sourceRows,compare};
