import test from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {readFileSync} from 'node:fs';import ts from 'typescript';
const require=createRequire(import.meta.url);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/greenhouse-pump-calibration.ts'),f=require('../src/data/greenhouse-fluid.ts'),{greenhouseWires}=require('../src/data/greenhouse-circuit.ts');
const input=(overrides={})=>({wires:new Set(greenhouseWires.map(w=>w[0])),shieldSeated:true,usbSeated:true,usbOn:true,barrelSeated:true,loadOn:true,program:'pump-calibration',cupSeated:true,...overrides});
const initial=()=>d.greenhousePumpCalibrationInitial(f.greenhouseFluidInitial(120,'catch'));
const primed=()=>{let s=d.greenhousePumpCalibrationStart(initial(),'prime',input());s=d.greenhousePumpCalibrationAdvance(s,input(),15500);assert.equal(s.mode,'idle');assert.equal(d.greenhouseLinePrimed(s.fluid),true);return s;};
test('a dry tube cannot earn a flow measurement and priming fills the real transport path first',()=>{
 const blocked=d.greenhousePumpCalibrationStart(initial(),'measure',input());assert.equal(blocked.mode,'idle');assert.ok(blocked.reason.includes('Prime'));
 let s=d.greenhousePumpCalibrationStart(initial(),'prime',input());assert.equal(s.powered,true);s=d.greenhousePumpCalibrationAdvance(s,input(),5000);assert.equal(s.fluid.catchMl,0);assert.ok(s.fluid.drawnMl>4.99);assert.equal(d.greenhouseLinePrimed(s.fluid),false);
 s=d.greenhousePumpCalibrationAdvance(s,input(),10500);assert.equal(s.mode,'idle');assert.equal(s.poweredMs,15000);assert.ok(s.fluid.catchMl>0);assert.ok(Math.abs(f.greenhouseFluidInventory(s.fluid)-120)<1e-8);
});
test('a timed result uses collected water after drops settle, not nominal pump rate',()=>{
 let s=primed(),before=s.fluid.catchMl;s=d.greenhousePumpCalibrationStart(s,'measure',input({flowMlPerSecond:.913}));s=d.greenhousePumpCalibrationAdvance(s,input({flowMlPerSecond:.913}),5000);assert.equal(s.mode,'settling');assert.equal(s.result,null);assert.equal(s.powered,false);
 s=d.greenhousePumpCalibrationAdvance(s,input({flowMlPerSecond:.913}),500);assert.equal(s.mode,'idle');assert.equal(s.result.poweredMs,5000);assert.equal(s.result.deliveredMl,s.fluid.catchMl-before);assert.equal(s.result.mlPerSecond,s.result.deliveredMl/5);assert.ok(Math.abs(s.result.mlPerSecond-.913)<.006);assert.ok(Math.abs(f.greenhouseFluidInventory(s.fluid)-120)<1e-8);
});
test('missing power, command, reference, outputs or cup placement prevent actuation',()=>{
 for(const overrides of [{usbOn:false},{usbSeated:false},{loadOn:false},{barrelSeated:false},{program:'calibration'},{cupSeated:false},...['pump-signal','pump-positive','pump-negative','pump-ground','pump-vin','common-ground'].map(id=>({wires:new Set(greenhouseWires.map(w=>w[0]).filter(w=>w!==id))}))]){
  const s=d.greenhousePumpCalibrationStart(initial(),'prime',input(overrides));assert.equal(s.mode,'idle');assert.equal(s.powered,false);assert.ok(s.reason);
 }
 const pot=d.greenhousePumpCalibrationInitial(f.greenhouseFluidInitial(120,'pot'));assert.equal(d.greenhousePumpCalibrationStart(pot,'prime',input()).mode,'idle');
});
test('power removal aborts a measurement immediately and preserves physical water without auto-resuming',()=>{
 let s=d.greenhousePumpCalibrationStart(primed(),'measure',input());s=d.greenhousePumpCalibrationAdvance(s,input(),1000);const inventory=f.greenhouseFluidInventory(s.fluid),drawn=s.fluid.drawnMl;s=d.greenhousePumpCalibrationAdvance(s,input({loadOn:false}),0);assert.equal(s.powered,false);assert.equal(s.purpose,null);assert.equal(s.result,null);
 s=d.greenhousePumpCalibrationAdvance(s,input(),1000);assert.equal(s.mode,'idle');assert.equal(s.fluid.drawnMl,drawn);assert.equal(s.result,null);assert.ok(Math.abs(f.greenhouseFluidInventory(s.fluid)-inventory)<1e-8);
});
test('manual stop cannot earn a complete timed trial and partitioning retains identical water state',()=>{
 const ready=primed();let whole=d.greenhousePumpCalibrationStart(ready,'measure',input()),parts=structuredClone(whole);whole=d.greenhousePumpCalibrationAdvance(whole,input(),5500);for(let n=0;n<55;n++)parts=d.greenhousePumpCalibrationAdvance(parts,input(),100);assert.deepEqual(parts,whole);
 let stopped=d.greenhousePumpCalibrationStart(ready,'measure',input());stopped=d.greenhousePumpCalibrationAdvance(stopped,input(),2000);stopped=d.greenhousePumpCalibrationStop(stopped);stopped=d.greenhousePumpCalibrationAdvance(stopped,input(),1000);assert.equal(stopped.result,null);assert.equal(stopped.poweredMs,2000);assert.equal(stopped.mode,'idle');
});
test('invalid trial settings cannot actuate the pump',()=>{
 assert.equal(d.greenhousePumpCalibrationStart(initial(),'prime',input({flowMlPerSecond:NaN})).powered,false);
 assert.throws(()=>d.greenhousePumpCalibrationAdvance(initial(),input(),-1),RangeError);assert.throws(()=>d.greenhousePumpCalibrationAdvance(initial(),input({flowMlPerSecond:2}),1000),RangeError);
});
test('the exact downloadable pump sketch enforces both time limits, ignores retriggers and honors stop',async()=>{
 const {mkdtempSync,writeFileSync,rmSync}=await import('node:fs'),{tmpdir}=await import('node:os'),{join}=await import('node:path'),{execFileSync}=await import('node:child_process'),dir=mkdtempSync(join(tmpdir(),'atlas-greenhouse-pump-sketch-'));
 try{
  const cpp=join(dir,'pump.cpp'),bin=join(dir,'pump'),source=[
   '#include <queue>',
   'using byte=unsigned char;const byte OUTPUT=1;const bool LOW=false,HIGH=true;unsigned long now=0;bool pins[32];int modes[32]={};',
   'unsigned long millis(){return now;}void pinMode(byte p,byte m){modes[p]=m;}void digitalWrite(byte p,bool v){pins[p]=v;}',
   'struct SerialMock{std::queue<char> commands;unsigned long baud=0;void begin(unsigned long b){baud=b;}int available(){return commands.size();}char read(){char c=commands.front();commands.pop();return c;}} Serial;',
   d.greenhousePumpCalibrationProgram,
   'int main(){for(auto &p:pins)p=true;setup();if(Serial.baud!=115200||modes[5]!=OUTPUT||modes[6]!=OUTPUT||pins[5]||pins[6])return 1;',
   'Serial.commands.push(\'m\');loop();if(!pins[5]||pins[6])return 2;now=1000;Serial.commands.push(\'p\');loop();now=4999;loop();if(!pins[5]||pins[6])return 3;now=5000;loop();if(pins[5]||pins[6])return 4;',
   'now=6000;Serial.commands.push(\'p\');loop();now=20999;loop();if(!pins[5]||pins[6])return 5;now=21000;loop();if(pins[5]||pins[6])return 6;',
   'now=22000;Serial.commands.push(\'m\');loop();now=22001;Serial.commands.push(\'x\');loop();now=23000;loop();if(pins[5]||pins[6])return 7;return 0;}',
  ].join('\n');writeFileSync(cpp,source);execFileSync('clang++',['-std=c++17',cpp,'-o',bin]);execFileSync(bin);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('insufficient reservoir water aborts a trial and a nearly full cup blocks starting',()=>{
 const {greenhouseIntakeMinimumMl,greenhouseCatchCapacityMl}=require('../src/data/greenhouse-plumbing.ts');let s=primed();s={...s,fluid:{...s.fluid,reservoirMl:greenhouseIntakeMinimumMl+.01}};const inventory=f.greenhouseFluidInventory(s.fluid);s=d.greenhousePumpCalibrationStart(s,'measure',input());s=d.greenhousePumpCalibrationAdvance(s,input(),1000);assert.equal(s.powered,false);assert.equal(s.result,null);assert.match(s.reason,/reservoir|Air entered/);assert.ok(Math.abs(f.greenhouseFluidInventory(s.fluid)-inventory)<1e-8);
 const full=initial();full.fluid={...full.fluid,catchMl:greenhouseCatchCapacityMl-.1};const blocked=d.greenhousePumpCalibrationStart(full,'prime',input());assert.equal(blocked.mode,'idle');assert.equal(blocked.powered,false);assert.ok(blocked.reason.includes('capacity'));
});
test('reinitializing the lesson preserves the filled line and already collected water',()=>{
 const ready=primed(),reset=d.greenhousePumpCalibrationInitial(ready.fluid);assert.equal(reset.fluid,ready.fluid);assert.ok(reset.fluid.catchMl>0);assert.equal(d.greenhouseLinePrimed(reset.fluid),true);assert.equal(reset.result,null);assert.equal(reset.powered,false);
});
test('receiver eligibility comes from actual cup and plant positions',()=>{
 const {greenhouseReceiverPose}=require('../src/data/greenhouse-receiver-fitting.ts');for(let progress=0;progress<=12;progress+=.25){const pose=greenhouseReceiverPose(progress),bound=d.greenhousePumpInputFromPose(input(),pose);assert.equal(bound.cupSeated,progress===0);if(progress>0)assert.equal(d.greenhousePumpCalibrationStart(initial(),'prime',bound).powered,false);}
});
