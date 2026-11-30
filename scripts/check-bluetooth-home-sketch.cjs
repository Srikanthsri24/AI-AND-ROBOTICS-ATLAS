const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
module.exports=function checkHomeSketch(cases,folder=path.resolve(__dirname,'../public/project-files')){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-home-sketch-'));
 try{
 fs.writeFileSync(path.join(tmp,'SoftwareSerial.h'),'#pragma once\n');
 const prelude=`#include <cstdint>
#include <cassert>
#include <iostream>
#include <string>
#include <vector>
#include <utility>
using byte=uint8_t;
enum{LOW=0,HIGH=1,INPUT=0,OUTPUT=1};
unsigned long clockUs=0;int pins[20]={},modes[20]={},incoming=-1;
std::string sent;std::vector<std::pair<unsigned long,unsigned long>> windows;
unsigned long millis(){return clockUs/1000;}
void delay(int ms){clockUs+=ms*1000;}
void pinMode(int p,int m){modes[p]=m;}
void digitalWrite(int p,int v){pins[p]=v;}
int digitalRead(int p){assert(p==5);for(auto w:windows)if(clockUs>=w.first&&clockUs<w.second)return HIGH;return LOW;}
struct SoftwareSerial{SoftwareSerial(int rx,int tx){assert(rx==2&&tx==3);}void begin(int baud){assert(baud==9600);}int available(){return incoming>=0;}int read(){int b=incoming;incoming=-1;return b;}void write(char c){assert(pins[4]==HIGH);sent+=c;clockUs+=1042;}};
`;
 const rows=cases.map(c=>`roomOn=${Number(c.room)};porchOn=${Number(c.porch)};pins[6]=roomOn;pins[7]=porchOn;clockUs=0;sent.clear();incoming=${c.byte};windows={${c.high.map(([a,b])=>`{${a}UL,${Number.isFinite(b)?b:4000000000}UL}`).join(',')}};loop();assert(pins[4]==LOW&&pins[6]==roomOn&&pins[7]==porchOn);std::cout<<roomOn<<"|"<<porchOn<<"|"<<clockUs<<"|";for(unsigned char c:sent)std::cout<<int(c)<<",";std::cout<<"\\n";`).join('\n');
 const file=path.join(tmp,'home.cpp'),exe=path.join(tmp,'home');
 fs.writeFileSync(file,prelude+fs.readFileSync(path.join(folder,'bluetooth_home.ino'),'utf8')+`\nint main(){setup();assert(modes[4]==OUTPUT&&modes[5]==INPUT&&modes[6]==OUTPUT&&modes[7]==OUTPUT&&pins[6]==LOW&&pins[7]==LOW&&pins[4]==LOW);${rows}}`);
 execFileSync('clang++',['-std=c++17','-Wall','-Wextra','-Werror','-I',tmp,file,'-o',exe]);
 return execFileSync(exe,[],{encoding:'utf8'}).trim().split('\n').map(line=>{const[r,p,t,bytes]=line.split('|');return{outputs:{room:r==='1',porch:p==='1'},elapsedUs:Number(t),received:bytes.split(',').filter(Boolean).map(n=>String.fromCharCode(Number(n))).join('')};});
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
};
