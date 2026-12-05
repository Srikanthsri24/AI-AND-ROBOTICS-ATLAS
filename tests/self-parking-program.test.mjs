import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const p=require('../src/data/self-parking-program.ts'),w=require('../src/data/self-parking-world.ts'),source=fs.readFileSync(new URL('../public/project-files/automatic_self_parking.ino',import.meta.url),'utf8');
const reviewed=()=>({...p.parkingProgramBegin(),board:'uno-r3',core:'avr',port:'virtual-usb',baud:115200,libraries:'builtin',reviewed:[0,1,2,3,4],answers:p.parkingProgramQuestions.map(q=>q.correct)});
function sample(index){let world={...w.parkingWorldInitial(),powered:false};const course=p.parkingCalibrationCourse(index);for(let n=0;n<250;n++)world=w.parkingWorldAdvance(world,5,{pressed:false,logicPower:true,motorPower:false,course});return world;}
function checked(){let state=p.parkingProgramLoad(reviewed(),true,true);for(let i=0;i<6;i++)state=p.parkingProgramRecordSensor(state,sample(i),0,true);return state;}
test('the five annotated sections cover the exact retained source, including its limitations and actual control pins',()=>{
 assert(p.parkingSketchMatches(source));assert(p.parkingSketchMatches(source.replaceAll('\n','\r\n')));assert(!p.parkingSketchMatches(source.replace('PWMA = 3','PWMA = 6')));
 const chunks=p.parkingCodeChapters.flatMap((_,i)=>p.parkingChapterLines(source,i));assert.deepEqual(chunks.map(l=>l.number),source.split('\n').map((_,i)=>i+1));assert.equal(chunks.map(l=>l.text).join('\n'),source);assert.throws(()=>p.parkingChapterLines(source,5),RangeError);assert.throws(()=>p.parkingChapterLines('void setup() {}',0));
});
test('loading rejects each wrong board/core/port/baud/library, unread source, missing wiring and unanswered behaviour checks',()=>{
 const correct=reviewed();assert.deepEqual(p.parkingProgramIssues(correct,true,true),[]);
 for(const bad of[{board:'nano'},{board:'uno-r4'},{core:'megaavr'},{port:'bluetooth'},{baud:9600},{libraries:'newping'},{reviewed:[0,1,2,3]},{answers:[0,0,1]}])assert.throws(()=>p.parkingProgramLoad({...correct,...bad},true,true));
 assert.throws(()=>p.parkingProgramLoad(correct,false,true));assert.throws(()=>p.parkingProgramLoad(correct,true,false));assert.throws(()=>p.parkingProgramLoad({...correct,active:false},true,true));
});
test('all six ruler positions use real geometry, fresh controller samples and a stationary motor-disabled bench',()=>{
 let state=p.parkingProgramLoad(reviewed(),true,true);for(let index=0;index<6;index++){
  const world=sample(index),step=p.parkingCalibrationSteps[index],ray=w.parkingSonar(world.pose,step.sensor,p.parkingCalibrationCourse(index));assert(Math.abs(ray.distanceMm-step.cm*10)<1e-7);
  const o=p.parkingCalibrationObservation(state,world,0,true);assert(o.canRecord,step.key+' '+o.message);assert(Math.abs(o.reading-step.cm)<=1);assert(!p.parkingCalibrationObservation(state,world,world.samples[step.sensor],true).canRecord);
  for(const invalid of[{...world,powered:false},{...world,pose:{...world.pose,z:world.pose.z+10}},{...world,controller:{...world.controller,standby:true}},{...world,controller:{...world.controller,range:[-1,-1,-1]}}])assert(!p.parkingCalibrationObservation(state,invalid,0,true).canRecord);
  assert.throws(()=>p.parkingProgramRecordSensor(state,world,0,false));const before={...world.pose};state=p.parkingProgramRecordSensor(state,world,0,true);assert.deepEqual(world.pose,before);
 }assert.equal(state.phase,'trial');assert.equal(state.checks.length,6);assert.deepEqual(new Set(state.checks.map(c=>c.key)),new Set(p.parkingCalibrationSteps.map(t=>t.key)));
 assert.throws(()=>p.parkingProgramRecordSensor({...p.parkingProgramLoad(reviewed(),true,true),calibrationIndex:5},sample(5),0,true),/earlier/);
});
test('a trial requires observed phases and actual contained geometry, not a Parked string alone',()=>{
 let state=checked(),world={...w.parkingWorldInitial(),powered:false};const course=w.parkingCourse();let done=false;
 for(let ms=0;ms<22000;ms+=5){world=w.parkingWorldAdvance(world,5,{pressed:ms>=1000&&ms<1100,logicPower:true,motorPower:true,course});if(world.controller.phase!=='IDLE'&&!state.trialPhases.includes(world.controller.phase))state={...state,trialPhases:[...state.trialPhases,world.controller.phase]};if(world.controller.lines.at(-1)==='Parked'){done=true;break;}}
 assert(done);assert(p.parkingProgramTrialReady(state,world,course));assert.equal(p.parkingProgramRecordTrial(state,world,course).phase,'ready');
 for(const bad of[{...world,pose:{...world.pose,x:0}},{...world,collision:'target'},{...world,controller:{...world.controller,phase:'CENTER'}}])assert(!p.parkingProgramTrialReady(state,bad,course));
 assert(!p.parkingProgramTrialReady({...state,trialPhases:['SCAN']},world,course));assert(!p.parkingProgramTrialReady({...state,checks:state.checks.slice(1)},world,course));assert(!p.parkingProgramTrialReady({...state,active:false},world,course));
});
test('versioned lesson checkpoints reject corrupt progress and restart a reloaded trial from a fresh route',()=>{
 const setup=reviewed();assert.deepEqual(p.parkingProgramRestore(p.parkingProgramSave(setup)),setup);const trial={...checked(),trialPhases:['SCAN']};assert.deepEqual(p.parkingProgramRestore(p.parkingProgramSave(trial)),{...trial,trialPhases:[]});
 for(const raw of[null,'{','null','{}',JSON.stringify({version:1,revision:'old',state:setup}),p.parkingProgramSave({...trial,checks:[]}),p.parkingProgramSave({...trial,phase:'ready',trialPhases:[]}),p.parkingProgramSave({...setup,answers:['1',0,1]})])assert.deepEqual(p.parkingProgramRestore(raw),p.parkingProgramInitial());
});
