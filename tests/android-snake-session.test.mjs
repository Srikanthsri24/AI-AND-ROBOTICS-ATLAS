import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,f);
const s=require('../src/data/android-snake-session.ts');
const advance=(state,settings,ms)=>{for(let n=0;n<ms;n+=20)state=s.snakeSessionStep(state,settings,20);return state;};
const on=()=>({...s.snakeSessionDefaults(),usb:true,servoPower:true,phone:true});
test('independent supplies gate physical motion without inventing queued commands',()=>{
 const settings=s.snakeSessionDefaults();let state=s.snakeSessionInitial();state=s.snakeSessionStep(state,settings,0,'L');state=advance(state,settings,200);assert.deepEqual(state.shafts,[90,90,90]);assert.equal(state.controller.mode,'S');
 settings.usb=true;settings.phone=true;state=s.snakeSessionStep(state,settings,0,'L');state=advance(state,settings,200);assert.deepEqual(state.controller.angles,[108,108,108]);assert.deepEqual(state.shafts,[90,90,90]);
 settings.servoPower=true;state=advance(state,settings,200);assert.deepEqual(state.shafts,[108,108,108]);
 settings.usb=false;state=s.snakeSessionStep(state,settings,0);state=advance(state,settings,200);assert.equal(state.bootAt,null);assert.deepEqual(state.shafts,[108,108,108]);assert.deepEqual(s.snakeSessionOutputs(state,settings).driven,[false,false,false]);
 settings.usb=true;state=advance(state,settings,220);assert.deepEqual(state.shafts,[90,90,90]);
});
test('phone disconnect, wrong radio mode and missing UART do not forge a stop byte',()=>{
 for(const gate of ['phone','uartMode','uartWire']){const settings=on();let state=s.snakeSessionStep(s.snakeSessionInitial(),settings,0,'L');state=advance(state,settings,200);settings[gate]=false;state=s.snakeSessionStep(state,settings,0,'R');assert.equal(state.controller.mode,'L');state=advance(state,settings,3780);assert.equal(state.controller.mode,'L');state=advance(state,settings,20);assert.equal(state.controller.mode,'S');state=advance(state,settings,200);assert.deepEqual(state.shafts,[90,90,90]);}
});
test('missing common ground or individual leads remove only the corresponding drive',()=>{
 const settings=on();settings.groundReference=false;let state=s.snakeSessionStep(s.snakeSessionInitial(),settings,0,'L');state=advance(state,settings,200);assert.deepEqual(state.shafts,[90,90,90]);
 settings.groundReference=true;settings.signals[1]=false;settings.servoPlugs[2]=false;state=advance(state,settings,200);assert.deepEqual(state.shafts,[108,90,90]);
 settings.signals[1]=true;state=advance(state,settings,200);assert.deepEqual(state.shafts,[108,108,90]);settings.servoPlugs[2]=true;state=advance(state,settings,200);assert.deepEqual(state.shafts,[108,108,108]);
});
test('an unpowered burst expires in logic time instead of replaying on reconnection',()=>{
 const settings=on();settings.servoPower=false;let state=s.snakeSessionStep(s.snakeSessionInitial(),settings,0,'R');state=advance(state,settings,4200);assert.equal(state.controller.mode,'S');settings.servoPower=true;state=advance(state,settings,200);assert.deepEqual(state.shafts,[90,90,90]);
});
test('zero-time commands cannot teleport the model and invalid tick sizes fail',()=>{const settings=on();const state=s.snakeSessionStep(s.snakeSessionInitial(),settings,0,'L');assert.deepEqual(state.shafts,[90,90,90]);assert.throws(()=>s.snakeSessionStep(state,settings,40),RangeError);});
