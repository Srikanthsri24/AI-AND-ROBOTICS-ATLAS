import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const a=require('../src/data/mimic-hand-actuators.ts'),fit=require('../src/data/mimic-hand-assembly.ts');
test('motor output requires both power and a signal; motion smoothing is bounded and reaches each independent command',()=>{
 const start=a.mimicServoRest(),target=[115,90,105,92,111];assert.equal(a.mimicServoStep(start,target,100,{logic:false,servo:true}),start);assert.equal(a.mimicServoStep(start,target,100,{logic:true,servo:false}),start);
 let pose=a.mimicServoStep(start,target,5,{logic:true,servo:true});assert(Math.abs(pose[0]-90.9)<1e-8);assert.equal(pose[1],90);assert(pose.every((v,i)=>v>=90&&v<=target[i]));for(let n=0;n<100;n++)pose=a.mimicServoStep(pose,target,5,{logic:true,servo:true});assert.deepEqual(pose,target);
 const off=a.mimicServoStep(pose,start,100,{logic:true,servo:false});assert.deepEqual(off,target);const returning=a.mimicServoStep(off,start,100,{logic:true,servo:true});assert.equal(returning[0],97);assert.equal(returning[1],90);
 assert.throws(()=>a.mimicServoStep(start,[120,90,90,90,90],5,{logic:true,servo:true}),RangeError);
});
test('the assembly only shows first power after USB fits, then removes servo output for horns and tendon tying',()=>{
 const usb=fit.mimicFitSteps.findIndex(s=>s.id==='usb'),state={...fit.mimicFitInitial(),active:true,index:usb,phase:'ready'};
 assert.deepEqual(a.mimicAssemblyPower(state,{logic:true,servo:true}),{logic:false,servo:false});assert.deepEqual(a.mimicAssemblyPower({...state,phase:'fitted'},{logic:false,servo:false}),{logic:true,servo:true});assert.deepEqual(a.mimicAssemblyPower({...state,index:usb+1},{logic:true,servo:true}),{logic:true,servo:false});
});
