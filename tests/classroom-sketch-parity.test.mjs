import{test}from'node:test';import assert from'node:assert/strict';import{createRequire}from'node:module';import fs from'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const runtime=require('../src/data/classroom-workshop-runtime.ts'),check=require('../scripts/check-classroom-sketches.cjs');
test('unchanged downloadable Arduino sketches compile and agree with classroom switch/range reference cases',()=>{
 const result=check();assert.equal(result.switchRows.length,2);assert.equal(result.rangeRows.length,6);
 for(const row of result.switchRows)assert.equal(row.output,runtime.classroomSwitchOutput(row.input===0).led?1:0);
 for(const row of result.rangeRows)assert.equal(row.display,runtime.classroomRangeReading(row.pulseUs*.01715).display);
});
