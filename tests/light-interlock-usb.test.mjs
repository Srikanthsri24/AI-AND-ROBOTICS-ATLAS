import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);
const d=require('../src/data/light-interlock-usb.ts'),{CatmullRomCurve3,Vector3}=require('three'),{tapUsbRequestedAdvance:step}=require('../src/data/tap-usb.ts');
test('600 mm jacket keeps exact plug joins across independent connector travel',()=>{
 assert.equal(d.interlockUsbParts.length,12);assert.equal(new Set(d.interlockUsbParts.map(p=>p.id)).size,12);
 for(let a=0;a<=12;a+=2)for(let b=0;b<=12;b+=2){const p=d.interlockUsbPose(a,b),c=new CatmullRomCurve3(p.points.map(p=>new Vector3(...p)),false,'centripetal');assert.ok(Math.abs(c.getLength()-600)<1e-4);assert.deepEqual(p.points[0],[p.uno[0]-24,p.uno[1],p.uno[2]]);assert.deepEqual(p.points.at(-1),[p.host[0]+24,p.host[1],p.host[2]]);assert.equal(p.uno[0],d.interlockUsbUnoFace[0]-a);assert.equal(p.host[0],d.interlockUsbHostFace[0]+b);}
 assert.throws(()=>d.interlockUsbPose(-1,0));
});
test('host seats before Uno; Uno withdraws before host',()=>{
 let s={unoWithdrawal:12,hostWithdrawal:12};for(let i=0;i<20;i++){s=step(s,50,true);if(s.hostWithdrawal>0)assert.equal(s.unoWithdrawal,12);}assert.deepEqual(s,{unoWithdrawal:0,hostWithdrawal:0});for(let i=0;i<20;i++){s=step(s,50,false);if(s.unoWithdrawal<12)assert.equal(s.hostWithdrawal,0);}assert.deepEqual(s,{unoWithdrawal:12,hostWithdrawal:12});
});
