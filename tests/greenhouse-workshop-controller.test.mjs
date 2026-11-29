import test from 'node:test';import assert from 'node:assert/strict';import{createRequire}from'node:module';import{readFileSync}from'node:fs';import ts from'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const d=require('../src/data/greenhouse-workshop-controller.ts');
const adc=c=>Math.round((c/100+.5)*1023/5),input=(soilAdc=570,temp=24)=>({usb:true,soilAdc,temperatureAdc:adc(temp)});
test('sampling starts at 250 ms; a dry sample earns exactly one 1.4 s command then a 12 s soak',()=>{
 let s=d.greenhouseControllerAdvance(d.greenhouseControllerInitial(),input(),249);assert.equal(s.valid,false);assert.equal(s.pump,false);
 s=d.greenhouseControllerAdvance(s,input(),1);assert.equal(s.valid,true);assert.equal(s.pump,true);assert.equal(s.moisture,0);
 s=d.greenhouseControllerAdvance(s,input(),1399);assert.equal(s.pump,true);
 s=d.greenhouseControllerAdvance(s,input(),1);assert.equal(s.pump,false);assert.equal(s.soak,true);
 s=d.greenhouseControllerAdvance(s,input(),11999);assert.equal(s.soak,true);assert.equal(s.pump,false);
 s=d.greenhouseControllerAdvance(s,input(),1);assert.equal(s.soak,false);assert.equal(s.pump,false,'The next ADC sampling boundary has not arrived');
 s=d.greenhouseControllerAdvance(s,input(),100);assert.equal(s.pump,true);assert.equal(s.wateringAt,13750);
});
test('fan keeps its state inside the hysteresis band; crossing each boundary changes it independently of soil',()=>{
 let s=d.greenhouseControllerAdvance(d.greenhouseControllerInitial(),input(300,30),250);assert.equal(s.fan,true);assert.equal(s.pump,false);
 s=d.greenhouseControllerAdvance(s,input(300,27),250);assert.equal(s.fan,true);
 s=d.greenhouseControllerAdvance(s,input(300,25),250);assert.equal(s.fan,false);
 s=d.greenhouseControllerAdvance(s,input(300,27),250);assert.equal(s.fan,false);
});
test('invalid sensor samples cancel loads, preserve a soak after an interrupted dose and recover only on later samples',()=>{
 let s=d.greenhouseControllerAdvance(d.greenhouseControllerInitial(),input(570,30),250);assert.equal(s.pump,true);assert.equal(s.fan,true);
 s=d.greenhouseControllerAdvance(s,input(0,30),250);assert.equal(s.valid,false);assert.equal(s.pump,false);assert.equal(s.fan,false);assert.equal(s.soak,true);assert.equal(s.soakAt,500);
 s=d.greenhouseControllerAdvance(s,input(),250);assert.equal(s.valid,true);assert.equal(s.pump,false);assert.equal(s.soak,true);
});
test('USB removal resets controller state without pretending to alter soil; time partitioning preserves pulse boundaries',()=>{
 const a=d.greenhouseControllerAdvance(d.greenhouseControllerInitial(),input(),1700);let b=d.greenhouseControllerInitial();for(let n=0;n<17000;n++)b=d.greenhouseControllerAdvance(b,input(),.1);assert.deepEqual(b,a);
 assert.deepEqual(d.greenhouseControllerAdvance(a,{...input(),usb:false},100),d.greenhouseControllerInitial());
 assert.throws(()=>d.greenhouseControllerAdvance(a,input(),10,{dry:300,wet:570}),RangeError);
 assert.throws(()=>d.greenhouseControllerAdvance(a,{...input(),soilAdc:NaN},10),RangeError);
});
test('calibration maps the measured references and does not invent moisture increase after watering',()=>{
 const r={dry:790,wet:400};let s=d.greenhouseControllerAdvance(d.greenhouseControllerInitial(),input(790),250,r);assert.equal(s.moisture,0);
 s=d.greenhouseControllerAdvance(s,input(595),250,r);assert.equal(s.moisture,50);
 s=d.greenhouseControllerAdvance(s,input(400),250,r);assert.equal(s.moisture,100);
 s=d.greenhouseControllerAdvance(s,input(790),2000,r);assert.equal(s.raw,790);assert.equal(s.moisture,0);
});

test('commands and samples match the actual downloadable C++ control loop across mixed sensor timelines',async()=>{
 const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path'),{execFileSync}=await import('node:child_process');
 const {smartGreenhouseProgram}=require('../src/data/smart-greenhouse.ts'),source=smartGreenhouseProgram.source;
 const constants=source.slice(source.indexOf('const byte PUMP='),source.indexOf('byte mac[]'));
 const globals=source.slice(source.indexOf('unsigned long sampled='),source.indexOf('void control('));
 const control=source.slice(source.indexOf('void control('),source.indexOf('void reply('));
 const dir=mkdtempSync(join(tmpdir(),'atlas-greenhouse-parity-'));
 try{
  const cpp=join(dir,'control.cpp'),bin=join(dir,'control');
  writeFileSync(cpp,`#include <iostream>\n#include <iomanip>\n#include <algorithm>\n#define F(x) x\nusing byte=unsigned char; const byte A0=14,A1=15; int soilInput=0,tempInput=0; bool pins[32]={};\nstruct SerialMock{template<class... T> void print(T... v){} template<class... T> void println(T... v){}} Serial;\nlong map(long x,long a,long b,long c,long d){return (x-a)*(d-c)/(b-a)+c;}\nlong constrain(long x,long lo,long hi){return std::min(hi,std::max(lo,x));}\nint analogRead(byte pin){return pin==A0?soilInput:tempInput;} void digitalWrite(byte pin,bool value){pins[pin]=value;}\n${constants}\n${globals}\n${control}\nint main(){unsigned long now;std::cout<<std::setprecision(9);while(std::cin>>now>>soilInput>>tempInput){control(now);std::cout<<raw<<' '<<moisture<<' '<<celsius<<' '<<valid<<' '<<pump<<' '<<fan<<' '<<soak<<' '<<pins[PUMP]<<' '<<pins[FAN]<<'\\n';}}\n`);
  execFileSync('clang++',['-std=c++17','-O0',cpp,'-o',bin]);
  const timeline=Array.from({length:24000},(_,i)=>{const now=i+1,soilAdc=now>=750&&now<1000?0:now>=6000&&now<14000?300:570,temp=now<2500?30:now<5000?27:now<9000?25:now<18000?27:31;return {now,...input(soilAdc,temp)};});
  const rows=execFileSync(bin,[],{input:timeline.map(r=>[r.now,r.soilAdc,r.temperatureAdc].join(' ')).join('\n')+'\n',encoding:'utf8',maxBuffer:8*1024*1024}).trim().split('\n');assert.equal(rows.length,timeline.length);
  let s=d.greenhouseControllerInitial();for(let i=0;i<timeline.length;i++){
   s=d.greenhouseControllerAdvance(s,timeline[i],1);const [raw,moisture,celsius,valid,pump,fan,soak,pinPump,pinFan]=rows[i].split(' ').map(Number),label='at '+timeline[i].now+' ms';
   assert.deepEqual([s.raw,s.moisture,+s.valid,+s.pump,+s.fan,+s.soak,+s.pump,+s.fan],[raw,moisture,valid,pump,fan,soak,pinPump,pinFan],label);
   assert.ok(Math.abs(s.celsius-celsius)<.00001,label+' single-precision TMP36 conversion');
  }
 }finally{rmSync(dir,{recursive:true,force:true});}
});
