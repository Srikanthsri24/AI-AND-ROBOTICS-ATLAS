import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const f=require('../src/data/mimic-flex-sensor.ts'),c=require('../src/data/mimic-hand-controller.ts'),e=require('../src/data/mimic-hand-electrical.ts');
test('all five strips preserve the same supplier-sized centerline through the full glove bend',()=>{
 for(let i=0;i<5;i++)for(const bend of[0,.2,.5,.8,1]){let length=0,prev=f.mimicFlexPoint(i,bend,0);for(let n=1;n<=10000;n++){const p=f.mimicFlexPoint(i,bend,f.mimicFlex.body*n/10000);length+=Math.hypot(...p.map((v,k)=>v-prev[k]));prev=p;}assert(Math.abs(length-f.mimicFlex.body)<.0001);assert.deepEqual(f.mimicFlexPoint(i,bend,0),[0,f.mimicFlex.radius,f.mimicFlexAnchor(i)]);}
 assert.equal(f.mimicFlex.active,55.37);assert.equal(f.mimicFlex.body+f.mimicFlex.lead,f.mimicFlex.overall);
});
test('short-sensor nominal resistance produces the intended 10 kΩ divider counts and still passes source calibration span',()=>{
 const open=c.mimicGloveAdc([0,0,0,0,0]),closed=c.mimicGloveAdc([1,1,1,1,1]);assert.equal(open[0],Math.round(1023*25000/35000));assert.equal(closed[0],Math.round(1023*100000/110000));assert(closed.every((v,i)=>v-open[i]>=25));
 const roots=Array.from({length:5},(_,i)=>e.mimicFlexContact(i));assert.equal(new Set(roots.map(p=>JSON.stringify(p))).size,5);
 for(let i=0;i<5;i++)assert.deepEqual(e.mimicWires.find(w=>w.id==='mimic-wire-flex-'+i).points[0],roots[i]);
});
