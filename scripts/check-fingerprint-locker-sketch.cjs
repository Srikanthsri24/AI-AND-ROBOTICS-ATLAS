const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
module.exports=function(initial,rows){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-locker-sketch-'));try{
 const sketch=fs.readFileSync(path.resolve(__dirname,'../public/project-files/fingerprint_locker.ino'),'utf8'),headers={
 'Servo.h':'#pragma once\nstruct Servo{int angle=0;void write(int n){angle=n;}void attach(int n){if(n!=9)throw 1;}};\n',
 'SoftwareSerial.h':'#pragma once\nstruct SoftwareSerial{SoftwareSerial(int rx,int tx){if(rx!=2||tx!=3)throw 2;}};\n',
 'Adafruit_Fingerprint.h':`#pragma once
constexpr byte FINGERPRINT_OK=0,FINGERPRINT_NOFINGER=2,FINGERPRINT_ERROR=1;
struct Adafruit_Fingerprint{int fingerID=0;Adafruit_Fingerprint(SoftwareSerial*){}void begin(int n){if(n!=57600)throw 3;}bool verifyPassword(){return readerReady;}byte getImage(){clockNow+=scanMs;return image;}byte image2Tz(){return converted?FINGERPRINT_OK:FINGERPRINT_ERROR;}byte fingerFastSearch(){fingerID=identity;return found?FINGERPRINT_OK:FINGERPRINT_ERROR;}};
`};
 for(const [name,content]of Object.entries(headers))fs.writeFileSync(path.join(dir,name),content);
 const prefix=`#include <cstdint>
#include <iostream>
#include <sstream>
using byte=uint8_t;
#define F(x) x
constexpr int INPUT_PULLUP=2,LOW=0,HIGH=1;
uint32_t clockNow=0,scanMs=0;bool initialDoor=false,door=false,doorDecision=false,readerReady=false,converted=false,found=false;int identity=0,reads=0;byte image=2;
uint32_t millis(){return clockNow;}int digitalRead(int pin){if(pin!=4)throw 4;return(reads++==0?door:doorDecision)?HIGH:LOW;}void pinMode(int pin,int mode){if(pin!=4||mode!=INPUT_PULLUP)throw 5;}
struct SerialStub{std::ostringstream out;void begin(int n){if(n!=115200)throw 6;}void println(const char*s){out<<s<<'~';}}Serial;
#include <SoftwareSerial.h>
`;
 const suffix=`
int main(){std::cin>>door>>readerReady;doorDecision=door;setup();std::cout<<latch.angle<<'|'<<Serial.out.str()<<'\\n';unsigned int imageInt;while(std::cin>>clockNow>>door>>doorDecision>>imageInt>>converted>>found>>identity>>scanMs){image=static_cast<byte>(imageInt);reads=0;Serial.out.str("");Serial.out.clear();loop();std::cout<<ready<<','<<waitingForRemoval<<','<<released<<','<<opened<<','<<releasedAt<<','<<nextScanAt<<','<<latch.angle<<'|'<<Serial.out.str()<<'\\n';}}
`;
 const source=path.join(dir,'check.cpp'),exe=path.join(dir,'check');fs.writeFileSync(source,prefix+sketch.replace(/unsigned long/g,'uint32_t')+suffix);execFileSync('c++',['-std=c++17','-Wall','-Wextra','-Werror','-I',dir,source,'-o',exe]);
 const lines=execFileSync(exe,[],{input:`${+initial.doorOpen} ${+initial.ready}\n`+rows.map(r=>`${r.now>>>0} ${+r.doorOpen} ${+(r.scan.doorOpenAtDecision??r.doorOpen)} ${{ok:0,error:1,none:2}[r.scan.image]} ${+r.scan.converted} ${+r.scan.found} ${r.scan.id} ${r.scan.scanMs??0}`).join('\n')+'\n',encoding:'utf8',maxBuffer:8*1024*1024}).trim().split('\n');
 const [angle,logs]=lines.shift().split('|');return{angle:+angle,setup:logs.split('~').filter(Boolean),rows:lines.map(line=>{const[state,logs]=line.split('|');return{state:state.split(',').map(Number),lines:logs.split('~').filter(Boolean)};})};
}finally{fs.rmSync(dir,{recursive:true,force:true});}};
