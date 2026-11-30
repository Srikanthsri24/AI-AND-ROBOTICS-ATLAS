const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
// Execute the unchanged downloadable source with host Arduino IO stubs.
// Host unsigned long is not AVR-width: rollover is checked separately in TS.
module.exports=function(scenarios,folder=path.resolve(__dirname,'../public/project-files')){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-refill-'));try{const prelude=`#include <cstdint>
#include <iostream>
#include <sstream>
#include <string>
using byte=uint8_t;
constexpr int LOW=0,HIGH=1,OUTPUT=1,INPUT_PULLUP=2;
#define F(x) x
unsigned long testNow=0;byte testBits=0;bool pin9=false;
unsigned long millis(){return testNow;}
void pinMode(int,int){}
int digitalRead(int pin){return testBits&(1<<(pin-2))?LOW:HIGH;}
void digitalWrite(int pin,int v){if(pin==9)pin9=v==HIGH;}
struct SerialStub{std::ostringstream out;std::string input;size_t cursor=0;void begin(int){}int available(){return int(input.size()-cursor);}int read(){return static_cast<unsigned char>(input[cursor++]);}template<class T>void print(T v){out<<v;}void println(){out<<"\\r\\n";}void println(const char* v){out<<v<<"\\r\\n";}} Serial;
`;const suffix=`
int main(){setup();unsigned bits;std::string incoming;while(std::cin>>testNow>>bits>>incoming){testBits=byte(bits);Serial.input=incoming=="-"?"":incoming;Serial.cursor=0;Serial.out.str("");Serial.out.clear();loop();std::cout<<int(candidate)<<'|'<<changedAt<<'|'<<started<<'|'<<lastPrint<<'|'<<stable<<'|'<<demand<<'|'<<pumping<<'|'<<int(fault)<<'|'<<pin9<<'|';for(unsigned char c:Serial.out.str())std::cout<<unsigned(c)<<',';std::cout<<'\\n';}}
`;const file=path.join(dir,'check.cpp'),exe=path.join(dir,'check');fs.writeFileSync(file,prelude+fs.readFileSync(path.join(folder,'tank_refill.ino'),'utf8')+suffix);execFileSync('c++',['-std=c++17','-Wall','-Wextra','-Werror',file,'-o',exe]);return scenarios.map(rows=>execFileSync(exe,[],{encoding:'utf8',input:rows.map(r=>[r.now,r.bits,r.received||'-'].join(' ')).join('\n')+'\n',maxBuffer:16*1024*1024}).trim().split('\n').map(line=>{const q=line.split('|');return{candidate:+q[0],changedAt:+q[1],started:+q[2],lastPrint:+q[3],stable:q[4]==='1',demand:q[5]==='1',pumping:q[6]==='1',fault:['clear','level-conflict','timeout'][+q[7]],pin9:q[8]==='1',serial:q[9].split(',').filter(Boolean).map(x=>String.fromCharCode(+x)).join('')||null};}));}finally{fs.rmSync(dir,{recursive:true,force:true});}};
