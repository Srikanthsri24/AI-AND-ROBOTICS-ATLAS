const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
module.exports=function checkClassroomSketches(folder=path.resolve(__dirname,'../public/project-files')){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas-classroom-sketches-'));
 const common='#include <cassert>\n#include <cstdint>\n#include <iostream>\n#include <sstream>\n#include <iomanip>\n#include <string>\nusing byte=uint8_t;\nenum{LOW=0,HIGH=1,INPUT=0,OUTPUT=1,INPUT_PULLUP=2};\nint modes[20]={};void pinMode(int p,int m){modes[p]=m;}\n';
 function run(name,prefix,main){
  const file=path.join(tmp,name+'.cpp'),exe=path.join(tmp,name);
  fs.writeFileSync(file,common+prefix+'\n'+fs.readFileSync(path.join(folder,name+'.ino'),'utf8')+'\n'+main);
  execFileSync('clang++',['-std=c++17','-Wall','-Wextra','-Werror',file,'-o',exe],{encoding:'utf8'});
  return execFileSync(exe,[],{encoding:'utf8'}).trim().split('\n');
 }
 try{
  const switchRows=run('classroom_switch',
   'int inputValue=HIGH,ledValue=-1;int digitalRead(int p){assert(p==2);return inputValue;}void digitalWrite(int p,int v){assert(p==9);ledValue=v;}',
   'int main(){setup();assert(modes[2]==INPUT_PULLUP&&modes[9]==OUTPUT);for(int v:{LOW,HIGH}){inputValue=v;loop();std::cout<<v<<"|"<<ledValue<<"\\n";}}'
  ).map(line=>{const[input,output]=line.split('|').map(Number);return{input,output};});
  const rangeRows=run('classroom_range',
   'unsigned long requestedPulse=0;int triggerLevel=LOW,microDelay=0,waitMs=0;void digitalWrite(int p,int v){assert(p==5);triggerLevel=v;}void delayMicroseconds(int us){assert(triggerLevel==HIGH);microDelay=us;}unsigned long pulseIn(int p,int level,unsigned long timeout){assert(p==6&&level==HIGH&&timeout==12000&&triggerLevel==LOW&&microDelay==10);return requestedPulse>timeout?0:requestedPulse;}void delay(int ms){waitMs=ms;}struct SerialReference{unsigned long baud=0;std::ostringstream text;void begin(unsigned long b){baud=b;}void print(float value,int digits){text<<std::fixed<<std::setprecision(digits)<<value;}void println(const char* value){text<<value<<"\\n";}}Serial;',
   'int main(){setup();assert(Serial.baud==115200&&modes[5]==OUTPUT&&modes[6]==INPUT&&triggerLevel==LOW);for(unsigned long pulse:{0UL,1UL,1458UL,3499UL,12000UL,12001UL}){requestedPulse=pulse;Serial.text.str("");Serial.text.clear();microDelay=0;waitMs=0;loop();assert(waitMs==250);std::cout<<pulse<<"|"<<Serial.text.str();}}'
  ).map(line=>{const[pulse,display]=line.split('|');return{pulseUs:Number(pulse),display};});
  return{switchRows,rangeRows};
 }finally{fs.rmSync(tmp,{recursive:true,force:true});}
};
if(require.main===module)console.log(JSON.stringify(module.exports(process.argv[2]),null,2));
