import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const{mimicCheckpointEncode:encode,mimicCheckpointDecode:decode}=require('../src/data/mimic-hand-checkpoint.ts'),{mimicFitInitial,mimicFitSteps}=require('../src/data/mimic-hand-assembly.ts');
test('all assembly checkpoints resume stable steps without replaying half transforms or restoring power',()=>{
 for(let index=0;index<mimicFitSteps.length;index++)for(const phase of['ready','fitting','fitted']){
  const state={...mimicFitInitial(),active:true,index,phase,elapsed:750,playing:true,autoplay:true},restored=decode(encode(state));
  assert.equal(restored.index,index);assert.equal(restored.phase,phase==='fitted'?'fitted':'ready');
  assert.equal(restored.elapsed,0);assert.equal(restored.playing,false);assert.equal(restored.autoplay,false);
  assert.deepEqual(Object.keys(restored).sort(),Object.keys(mimicFitInitial()).sort());
 }
 assert.equal(encode(mimicFitInitial()),null);
});
test('invalid or obsolete checkpoints are ignored safely',()=>{
 for(const value of[null,'','broken','null','{}','{"version":2,"step":"palm","fitted":true}','{"version":1,"step":"missing","fitted":true}','{"version":1,"step":"palm","fitted":"true"}'])assert.equal(decode(value),null);
});
