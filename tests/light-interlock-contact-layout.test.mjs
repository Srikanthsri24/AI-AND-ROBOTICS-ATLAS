import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,resolveJsonModule:true,esModuleInterop:true}}).outputText,f);
const {interlockContactLayout:layout}=require('../src/data/light-interlock-contact-layout.ts');
const {interlockContactThread:thread}=require('../src/data/light-interlock-contact-thread.ts');
const {interlockWireLengths:lengths,interlockWireCurve:route}=require('../src/data/light-interlock-wire-routes.ts');
test('layout starts at the exact threaded cable and ends at the exact loose terminal route',()=>{
  for(const id of ['contact-signal','contact-ground']){
    const a=layout(id,0),b=thread(id,1,lengths[id]),c=layout(id,1),d=route(id,{from:0,to:12});
    for(let n=0;n<=100;n++){
      assert.ok(a.curve.getPointAt(n/100).distanceTo(b.curve.getPointAt(n/100))<1e-8);
      assert.ok(c.curve.getPointAt(n/100).distanceTo(d.getPointAt(n/100))<1e-8);
    }
    assert.deepEqual(a.root.toArray(),b.root.toArray());assert.deepEqual(c.axis.toArray(),[0,1,0]);
    assert.throws(()=>layout(id,-.1));assert.throws(()=>layout(id,NaN));
  }
});
test('feeding preserves prepared length, fixed factory joint and a clear axial wall crossing',()=>{
  for(const id of ['contact-signal','contact-ground'])for(let n=0;n<=40;n++){
    const p=layout(id,n/40),sign=id==='contact-signal'?1:-1;
    assert.ok(Math.abs(p.curve.getLength()-lengths[id])<1e-4);
    assert.deepEqual(p.curve.getPoint(0).toArray(),[sign*24,68,65]);
    assert.ok(p.curve.getPoint(1).distanceTo(p.root)<1e-8);
    assert.ok(Math.abs(p.axis.length()-1)<1e-8);
    for(const q of p.curve.getSpacedPoints(1500))if(q.z>=72&&q.z<=75&&Math.abs(q.x)<97){
      assert.ok(Math.hypot(q.x-sign*18,q.y-60)<.05,'Wire stays centred through the real front opening');
    }
  }
});
