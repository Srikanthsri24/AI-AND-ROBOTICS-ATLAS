import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const {Vector3}=require('three'),{parkingLeads,parkingLeadCurve,parkingCableExit}=require('../src/data/self-parking-wiring.ts');
const {parkingInsertionCurve,parkingPreparedArcLength}=require('../src/data/self-parking-insertion.ts');
const layout=require('../src/data/self-parking-flex-layout.json');
test('all 54 real jumper tails have their own authored flex; prepared solder joints cannot unplug',()=>{
  const tails=parkingLeads.flatMap(l=>l.ends.map((p,i)=>({l,p,i}))).filter(x=>x.p.kind!=='solder');
  assert.equal(tails.length,54);assert.equal(Object.keys(layout).length,54);
  for(const {l,p,i}of tails){const a=layout[l.id+(i?'-to':'-from')];assert(a&&a.windowMm>0&&a.windowMm<l.lengthMm);assert(Math.abs(Math.hypot(...a.direction)-1)<1e-8);}
  for(const l of parkingLeads)for(let i=0;i<2;i++)if(l.ends[i].kind==='solder')assert.throws(()=>parkingInsertionCurve(l,{from:i?0:1,to:i?1:0}),/solder/);
});
test('every independent insertion retains cable length, physical plug exit and tangent across its full 6 mm travel',()=>{
  for(const l of parkingLeads)for(let end=0;end<2;end++){
    if(l.ends[end].kind==='solder')continue;
    for(const withdrawal of[.05,.5,1,2,3,4,5,6]){
      const motion={from:end?0:withdrawal,to:end?withdrawal:0},c=parkingInsertionCurve(l,motion),start=new Vector3(...parkingCableExit(l.ends[0],motion.from)),finish=new Vector3(...parkingCableExit(l.ends[1],motion.to));
      assert(Math.abs(c.getLength()-parkingPreparedArcLength(l))<.002,l.id+' fixed cut length');
      assert(c.getPoint(0).distanceTo(start)<1e-6,l.id+' first strain relief');assert(c.getPoint(1).distanceTo(finish)<1e-6,l.id+' second strain relief');
      assert(c.getTangent(0).dot(new Vector3(...l.ends[0].axis))>.999,l.id+' first tangent');assert(c.getTangent(1).dot(new Vector3(...l.ends[1].axis).negate())>.999,l.id+' second tangent');
    }
  }
});
test('local insertion leaves the authored central loom unchanged outside the active tail',()=>{
  for(const l of parkingLeads)for(let end=0;end<2;end++){
    if(l.ends[end].kind==='solder')continue;
    const c=parkingInsertionCurve(l,{from:end?0:6,to:end?6:0}),base=parkingLeadCurve(l),win=layout[l.id+(end?'-to':'-from')].windowMm;
    for(let i=0;i<=40;i++){const t=i/40,distance=(end?1-t:t)*base.getLength();if(distance<=win)continue;assert(c.getPoint(t).distanceTo(base.getPointAt(t))<1e-7,l.id+' centre moved');}
  }
});
test('two free endpoints retain prepared cable length without inventing movable solder joints',()=>{
  for(const l of parkingLeads){if(l.ends.some(p=>p.kind==='solder'))continue;for(const[from,to]of[[.5,.5],[3,6],[6,3],[6,6]]){const c=parkingInsertionCurve(l,{from,to});assert(Math.abs(c.getLength()-parkingPreparedArcLength(l))<.002,l.id+' both tails');}}
});
test('every 0.1 mm animation keyframe prepares successfully for all 54 contacts',()=>{
  let count=0;for(const l of parkingLeads)for(let end=0;end<2;end++){
    if(l.ends[end].kind==='solder')continue;
    for(let n=1;n<=60;n++){const c=parkingInsertionCurve(l,{from:end?0:n/10,to:end?n/10:0});assert(Math.abs(c.getLength()-parkingPreparedArcLength(l))<.002,l.id+' keyframe '+n);count++;}
  }assert.equal(count,3240);
});
