import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/data/recycling82-demo-story.ts',import.meta.url),'utf8');
const js=ts.transpile(source,{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022});
const {recycling82DemoStory:story}=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
const ready={logicPowered:true,loaded:true,calibrated:true,motorPowered:true,state:{phase:'idle',intakeSeen:false,exitSeen:false,route:null,reason:'Test fault'}};
test('demo preparation explains distinct logic, calibration, code and motor prerequisites',()=>{
 for(const [key,text]of [['logicPowered','wake up'],['calibrated','Teach'],['loaded','instructions'],['motorPowered','servo drives']]){
  const r=story({...ready,[key]:false});assert.equal(r.step,0);assert(r.title.includes(text));
 }
});
test('narration follows actual controller phases without supplying success or position inputs',()=>{
 const stages={reading:1,aiming:3,releasing:4,confirming:5,closing:5,homing:5,complete:5};
 for(const [phase,step]of Object.entries(stages)){const input={...ready,state:{...ready.state,phase}},before=JSON.stringify(input);assert.equal(story(input).step,step);assert.equal(JSON.stringify(input),before);}
 assert.equal(story({...ready,state:{...ready.state,phase:'reading',intakeSeen:true}}).step,2);
});
test('faults and unknown returns never describe an earned point',()=>{
 const fault=story({...ready,state:{...ready.state,phase:'fault'}});assert.equal(fault.explanation,'Test fault');assert.match(fault.next,/Do not force/);
 const returned=story({...ready,state:{...ready.state,phase:'complete',route:2}});assert.match(returned.explanation,/no point/);
 const confirmation=story({...ready,state:{...ready.state,phase:'confirming'}});assert.match(confirmation.title,/Waiting for proof/);
});
