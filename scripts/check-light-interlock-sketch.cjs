const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
module.exports=function(initial,rows){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-light-interlock-'));try{const sketch=fs.readFileSync(path.resolve(__dirname,'../public/project-files/visible_light_interlock.ino'),'utf8');
// Arduino unsigned long is 32 bits; use its exact-width host equivalent.
const cpp=`#include <cstdint>
#include <iostream>
#include <sstream>
#include <string>
#include <algorithm>
using byte=uint8_t;
#define F(x) x
constexpr int INPUT_PULLUP=2,OUTPUT=1,LOW=0,HIGH=1;uint32_t clockNow=0;bool lid=false,pressed=false,led=false;
uint32_t millis(){return clockNow;}int digitalRead(int pin){return (pin==2?lid:pressed)?LOW:HIGH;}void digitalWrite(int pin,int value){if(pin!=9)throw 1;led=value==HIGH;}void pinMode(int pin,int mode){if(mode!=(pin==9?OUTPUT:INPUT_PULLUP))throw 2;}
struct SerialStub{std::ostringstream out;void begin(int baud){if(baud!=115200)throw 3;}void println(const char*s){out<<s<<'~';}}Serial;
`+sketch.replace(/unsigned long/g,'uint32_t')+`
int main(){std::cin>>lid>>pressed;setup();std::cout<<Serial.out.str()<<'\\n';while(std::cin>>clockNow>>lid>>pressed){Serial.out.str("");Serial.out.clear();loop();std::cout<<running<<','<<previousLidClosed<<','<<rawPressed<<','<<stablePressed<<','<<eligiblePress<<','<<buttonChangedAt<<','<<cycleStartedAt<<','<<led<<'|'<<Serial.out.str()<<'\\n';}}
`;const source=path.join(dir,'check.cpp'),exe=path.join(dir,'check');fs.writeFileSync(source,cpp);execFileSync('c++',['-std=c++17','-Wall','-Wextra','-Werror',source,'-o',exe]);const lines=execFileSync(exe,[],{input:`${+initial.lid} ${+initial.pressed}\n`+rows.map(r=>`${r.now>>>0} ${+r.lid} ${+r.pressed}`).join('\n')+'\n',encoding:'utf8',maxBuffer:8*1024*1024}).trim().split('\n');return{setup:lines.shift().split('~').filter(Boolean),rows:lines.map(l=>{const[state,logs]=l.split('|');return{state:state.split(',').map(Number),lines:logs.split('~').filter(Boolean)};})};}finally{fs.rmSync(dir,{recursive:true,force:true});}};
