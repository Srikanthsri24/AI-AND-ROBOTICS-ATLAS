import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const r=require('../src/data/gesture-rover-firmware.ts'),compiled=require('../scripts/check-gesture-rover-sketch.cjs');
const sample=(pitch=0,roll=0,enable=false)=>({frame:r.gestureFrameFromAngles(pitch,roll),enable}),level=()=>Array.from({length:24},()=>sample()),boot=(frames=level())=>r.gestureFirmwareBoot(frames);
const snap=s=>({calibrated:s.calibrated,pitchZero:s.pitchZero,rollZero:s.rollZero,clockMs:s.clockMs,reads:s.reads,driveChanges:s.driveChanges,pins:s.pins,serial:s.serial});
test('downloadable Arduino sketch matches boot failures, quantized thresholds, motor pins, drive caching, read latch and serial output',()=>{
 const all=[];for(const p of[-60,-55.01,-55,-54.99,-25,-15.01,-15,-14.99,0,14.99,15,15.01,25,54.99,55,55.01,60])for(const q of[-60,-25,-15,0,15,25,60])for(const held of[false,true])all.push(sample(p,q,held));
 for(const p of[25,-25])for(const q of[20.99,21,21.01,25,-25])all.push(sample(p,q,true));for(let i=0;i<14;i++)all.push(sample(25,0,true));
 const scenarios=[{name:'level',boot:level()},{name:'offset',boot:Array.from({length:24},()=>sample(7,-3))},{name:'near-ten',boot:Array.from({length:24},()=>sample(9.99,0))},{name:'over-ten',boot:Array.from({length:24},()=>sample(10.01,0))},{name:'steady-span',boot:Array.from({length:24},(_,i)=>sample(i%2?1.99:-1.99,0))},{name:'unstable',boot:Array.from({length:24},(_,i)=>sample(i%2?2.1:-2.1,0))},{name:'wake-failed',wake:false,boot:[]},{name:'range-failed',range:false,boot:[]}];
 for(const [name,index]of[['enable-first',0],['enable-later',10]]){const frames=level();frames[index].enable=true;scenarios.push({name,boot:frames});}
 for(const fault of['nack','short'])for(const index of[0,12]){const frames=level();frames[index].frame.fault=fault;scenarios.push({name:fault+'-'+index,boot:frames});}
 for(const z of[12287,12288,20480,20481,0,-16384])scenarios.push({name:'raw-z-'+z,boot:Array.from({length:24},()=>({frame:{x:0,y:0,z,fault:'none'},enable:false}))});
 for(const s of scenarios)s.steps=[...all,{...sample(25,0,true),frame:{...sample(25,0,true).frame,fault:'nack'}},...Array.from({length:14},()=>sample(25,0,true))];
 for(const fault of['short','low-g','high-g','inverted']){const frame=fault==='short'?{...r.gestureLevelFrame(),fault:'short'}:fault==='low-g'?{x:0,y:0,z:12287,fault:'none'}:fault==='high-g'?{x:0,y:0,z:20481,fault:'none'}:{x:0,y:0,z:-16384,fault:'none'};scenarios.push({name:'live-'+fault,boot:level(),steps:[sample(25,0,true),{frame,enable:true},...Array.from({length:14},()=>sample(25,0,true))]});}
 const rows=compiled(scenarios);let checked=0;
 scenarios.forEach((c,i)=>{let state=r.gestureFirmwareBoot(c.boot,c.wake!==false,c.range!==false).state;const expected=[snap(state)];for(const input of c.steps){state=r.gestureFirmwareStep(state,input.frame,input.enable);expected.push(snap(state));}assert.equal(rows[i].length,expected.length);rows[i].forEach((actual,j)=>{const want=expected[j];assert.ok(Math.abs(actual.pitchZero-want.pitchZero)<1e-5,c.name+' pitch zero');assert.ok(Math.abs(actual.rollZero-want.rollZero)<1e-5,c.name+' roll zero');assert.deepEqual({...actual,pitchZero:0,rollZero:0},{...want,pitchZero:0,rollZero:0},c.name+' row '+j);checked++;});});
 assert.ok(checked>5000);console.log('Gesture compiled boot/loop snapshots compared:',checked);
});
test('calibration consumes 24 released, level samples with a 480 ms span; early failures retain only achieved work',()=>{
 let b=boot();assert.equal(b.state.clockMs,630);assert.equal(b.state.serial,'READY\r\n');assert.equal(b.accepted,24);assert.equal(b.state.reads,24);
 const held=level();held[0].enable=true;b=boot(held);assert.equal(b.reason,'enable-held');assert.equal(b.state.reads,0);assert.equal(b.state.clockMs,150);
 const fail=level();fail[5].frame.fault='short';b=boot(fail);assert.equal(b.accepted,5);assert.equal(b.state.reads,6);assert.equal(b.state.clockMs,250);assert.equal(b.reason,'invalid-reading');
 assert.equal(r.gestureFirmwareBoot([],false).state.clockMs,0);assert.equal(r.gestureFirmwareBoot([],true,false).reason,'range-failed');assert.equal(r.gestureFirmwareBoot([],true,false).state.reads,0);assert.throws(()=>boot([]),RangeError);
});
test('fault recovery requires reset, release stops immediately, and repeated commands do not rewrite the driver',()=>{
 let s=boot().state;s=r.gestureFirmwareStep(s,r.gestureFrameFromAngles(25,0),true);assert.deepEqual([s.left,s.right,s.pins.pwm5,s.pins.pwm6,s.pins.d12],[1,1,105,105,true]);const count=s.driveChanges;s=r.gestureFirmwareStep(s,r.gestureFrameFromAngles(25,0),true);assert.equal(s.driveChanges,count);s=r.gestureFirmwareStep(s,r.gestureFrameFromAngles(25,0),false);assert.equal(s.gesture,'Stop');assert.equal(s.pins.d12,false);
 s=r.gestureFirmwareStep(s,{...r.gestureLevelFrame(),fault:'nack'},true);const reads=s.reads;for(let i=0;i<24;i++)s=r.gestureFirmwareStep(s,r.gestureFrameFromAngles(25,0),true);assert.equal(s.reads,reads);assert.equal(s.calibrated,false);assert.equal(s.gesture,'Stop');assert.equal(boot().state.calibrated,true);
});
test('gravity limits include exact 0.75 / 1.25 g, reject inverted frames, and use acceleration only',()=>{
 for(const z of[12288,20480])assert.ok(r.gestureReadFrame({x:0,y:0,z,fault:'none'}));for(const z of[12287,20481,0,-16384])assert.equal(r.gestureReadFrame({x:0,y:0,z,fault:'none'}),null);
 assert.throws(()=>r.gestureReadFrame({x:32768,y:0,z:16384,fault:'none'}),RangeError);assert.throws(()=>r.gestureFrameFromAngles(90,0),RangeError);
 const diagonal=r.gestureFirmwareStep(boot().state,r.gestureFrameFromAngles(25,25),true);assert.equal(diagonal.gesture,'Stop');
});
test('AVR Print rounding and unsigned report intervals stay distinct from ESP32 printf and motion timing',()=>{
 assert.equal(r.gesturePrintAngle(.25),'0.3');assert.equal(r.gesturePrintAngle(-.25),'-0.3');assert.equal(r.gesturePrintAngle(-0),'0.0');
 const s={...boot().state,clockMs:4294967290,lastPrintMs:4294967100};const wrapped=r.gestureFirmwareStep(s,r.gestureLevelFrame(),false);assert.equal(wrapped.clockMs,12);assert.equal(wrapped.lastPrintMs,4294967290);assert.equal(wrapped.serial,'0.0,0.0 | STOP\r\n');assert.equal(r.gestureFirmwareStep(wrapped,r.gestureLevelFrame(),false).serial,null);
});
