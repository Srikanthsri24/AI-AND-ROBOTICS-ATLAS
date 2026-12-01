const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
// Compile the actual download; stubs record writes, not physical servo response.
module.exports=function(scenarios){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-snake-'));try{
fs.writeFileSync(path.join(dir,'Servo.h'),'#pragma once\nstruct Servo { void write(int){} void attach(int){} };\n');
fs.writeFileSync(path.join(dir,'SoftwareSerial.h'),'#pragma once\n#include <string>\nstruct SoftwareSerial {std::string input;size_t cursor=0;SoftwareSerial(int,int){}void begin(int){}int available(){return int(input.size()-cursor);}int read(){return input[cursor++];}};\n');
const prelude=`#include <cstdint>
#include <iostream>
#include <algorithm>
using byte=uint8_t;
#define F(x) x
#define PI 3.1415926535897932384626433832795
unsigned long testNow=0;
unsigned long millis(){return testNow;}
template<class T>T constrain(T value,T low,T high){return std::max(low,std::min(high,value));}
struct SerialStub {void begin(int){}template<class T>void print(T){}template<class T>void println(T){}} Serial;
`;
const suffix=`
int main(){setup();std::string incoming;while(std::cin>>testNow>>incoming){phone.input=incoming=="-"?"":incoming;phone.cursor=0;loop();std::cout<<mode<<' '<<commandAt<<' '<<updatedAt;for(auto angle:currentAngle)std::cout<<' '<<angle;std::cout<<'\\n';}}
`;
const source=path.join(dir,'check.cpp'),exe=path.join(dir,'check');fs.writeFileSync(source,prelude+fs.readFileSync(path.resolve(__dirname,'../public/project-files/android_snake.ino'),'utf8')+suffix);
execFileSync('c++',['-std=c++17','-Wall','-Wextra','-Werror','-I',dir,source,'-o',exe]);
return scenarios.map(rows=>execFileSync(exe,[],{encoding:'utf8',input:rows.map(r=>`${r.now} ${r.received||'-'}`).join('\n')+'\n',maxBuffer:16*1024*1024}).trim().split('\n').map(line=>{const [mode,commandAt,updatedAt,...angles]=line.split(' ');return {mode,commandAt:+commandAt,updatedAt:+updatedAt,angles:angles.map(Number)};}));
}finally{fs.rmSync(dir,{recursive:true,force:true});}};
