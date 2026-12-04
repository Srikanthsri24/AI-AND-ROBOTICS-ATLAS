const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process');
module.exports=function(found,rows){const dir=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-solar-meter-'));try{
fs.writeFileSync(path.join(dir,'Wire.h'),'#pragma once\n');
fs.writeFileSync(path.join(dir,'Adafruit_INA219.h'),`#pragma once
extern bool sensorFound,busOK,currentOK,calibrated;extern float busValue,currentValue;extern std::string calls;
struct Adafruit_INA219 {bool lastOK=true; explicit Adafruit_INA219(int address){if(address!=0x40)throw 1;} bool begin(){return sensorFound;}void setCalibration_16V_400mA(){calibrated=true;}float getBusVoltage_V(){calls+="V";lastOK=busOK;return busValue;}float getCurrent_mA(){calls+="I";lastOK=currentOK;return currentValue;}bool success(){calls+="?";return lastOK;}};
`);
const source=`#include <cstdint>
#include <iostream>
#include <sstream>
#include <iomanip>
#include <string>
#define F(x) x
bool sensorFound=true,busOK=true,currentOK=true,calibrated=false;float busValue=0,currentValue=0;std::string calls;
uint32_t testNow=0;uint32_t millis(){return testNow;}struct Halt{};void delay(unsigned long n){testNow+=uint32_t(n);if(!sensorFound)throw Halt{};}
struct SerialStub{std::ostringstream out;void begin(int baud){if(baud!=115200)throw 2;}void print(const char* s){out<<s;}void print(char c){out<<c;}void print(double n,int precision){out<<std::fixed<<std::setprecision(precision)<<n;}void println(const char* s){out<<s<<'\\n';}void println(double n,int precision){print(n,precision);out<<'\\n';}} Serial;
`+fs.readFileSync(path.resolve(__dirname,'../public/project-files/solar_meter.ino'),'utf8')+`
int main(){int found;std::cin>>found;sensorFound=bool(found);try{setup();}catch(Halt&){}std::cout<<calibrated<<'|'<<Serial.out.str();if(!sensorFound)return 0;while(std::cin>>testNow>>busValue>>currentValue>>busOK>>currentOK){Serial.out.str("");Serial.out.clear();calls.clear();loop();std::string line=Serial.out.str();if(!line.empty()&&line.back()=='\\n')line.pop_back();std::cout<<testNow<<'|'<<calls<<'|'<<line<<'\\n';}}
`;
const input=path.join(dir,'check.cpp'),exe=path.join(dir,'check');fs.writeFileSync(input,source);execFileSync('c++',['-std=c++17','-Wall','-Wextra','-Werror','-I',dir,input,'-o',exe]);const lines=execFileSync(exe,[],{encoding:'utf8',input:(found?'1':'0')+'\n'+rows.map(r=>`${r.now} ${r.volts} ${r.milliamps} ${r.voltageOk?1:0} ${r.currentOk?1:0}`).join('\n')+'\n',maxBuffer:8*1024*1024}).trim().split('\n'),[calibrated,setup]=lines.shift().split('|');return{calibrated:calibrated==='1',setup,rows:lines.map(line=>{const[after,calls,text]=line.split('|');return{after:+after,calls,text};})};
}finally{fs.rmSync(dir,{recursive:true,force:true});}};
