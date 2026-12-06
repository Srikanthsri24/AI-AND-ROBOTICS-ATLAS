import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const h=require('../src/data/ble-arm-logic-harness.ts'),b=require('../src/data/ble-arm-bench.ts');
test('ten physical leads have unique pin contacts and use two independent five-hole tie strips',()=>{
 assert.equal(h.bleArmLogicWires.length,10);const contacts=h.bleArmLogicWires.flatMap(w=>w.ends.map(e=>e.at.join(',')));assert.equal(new Set(contacts).size,20);assert.equal(new Set(h.bleArmLogicParts.map(p=>p.id)).size,30);
 const plus=[0,1,2].map(i=>h.bleArmTiePoint(true,i)),minus=[0,1,2,3].map(i=>h.bleArmTiePoint(false,i));assert(plus.every(p=>p[0]===plus[0][0]&&p[2]<45));assert(minus.every(p=>p[0]===minus[0][0]&&p[2]>45));assert.notEqual(plus[0][0],minus[0][0]);
});
test('independent end travel retains the exact authored wire centreline and its physical housing joins',()=>{
 for(let i=0;i<10;i++)for(const pose of[[0,0],[12,0],[0,12],[12,12],[3,9],[9,3]]){const c=h.bleArmLogicCurve(i,pose);assert(Math.abs(c.getLength()-h.bleArmLogicLengths[i])<1e-3);for(let end=0;end<2;end++){const expected=h.bleArmTerminalPose(h.bleArmLogicWires[i].ends[end],pose[end]);assert(c.getPoint(end).distanceTo({x:expected.exit[0],y:expected.exit[1],z:expected.exit[2]})<1e-8);}assert(c.getTangent(0).y>.99999);assert(c.getTangent(1).y<-.99999);for(const p of c.getPoints(100))assert(p.y>=17.8,'Wire enters board height');}
});
test('either missing end of each I²C or logic feed blocks actual sketch initialization',()=>{
 for(const id of['five-feed','ground-feed','pca-vcc','pca-ground','sda','scl'])for(const end of[0,1]){let s=b.bleArmBenchFitEnd(b.bleArmBenchInitial(),id,end,12);s=b.bleArmBenchPower(s,'logic',true);assert(s.controller.halted,id+' '+end);assert.match(s.controller.messages[0],/unavailable/);}
 let s=b.bleArmBenchPower(b.bleArmBenchInitial(),'logic',true);assert.throws(()=>b.bleArmBenchFitEnd(s,'sda',0,12));s=b.bleArmBenchPower(b.bleArmBenchInitial(),'servo',true);assert.throws(()=>b.bleArmBenchFitEnd(s,'sda',0,12));
});
test('radio supply, CTS and TXO produce distinct powered, held and lost-byte outcomes',()=>{
 for(const id of['radio-vin','radio-ground']){let s=b.bleArmBenchFitEnd(b.bleArmBenchInitial(),id,1,12);s=b.bleArmBenchPower(s,'logic',true);assert(!s.controller.halted);assert(!b.bleArmRadioPowered(s));assert.throws(()=>b.bleArmBenchConnection(s,true));}
 function trial(id){let s=b.bleArmBenchFitEnd(b.bleArmBenchInitial(),id,1,12);s=b.bleArmBenchPower(s,'logic',true);s=b.bleArmBenchConnection(s,true);return b.bleArmBenchAdvance(b.bleArmBenchSend(s,'H'),100);}
 const cts=trial('radio-cts');assert(!cts.controller.armed);assert.equal(cts.radioQueue.length,1);assert.equal(cts.queue.length,0);
 const txo=trial('radio-txo');assert(!txo.controller.armed);assert.equal(txo.radioQueue.length,0);assert.equal(txo.queue.length,0);assert.equal(txo.controller.messageCount,1);
 let s=b.bleArmBenchPower(cts,'logic',false);s=b.bleArmBenchFitEnd(s,'radio-cts',1,0);s=b.bleArmBenchPower(s,'logic',true);assert.equal(s.radioQueue.length,0);assert(!s.controller.armed);s=b.bleArmBenchConnection(s,true);s=b.bleArmBenchAdvance(b.bleArmBenchSend(s,'H'),100);assert(s.controller.armed);
});
test('continuous seating envelope contains intermediate arches and separates every jacket pair',()=>{
 const {envelope,overlaps}=require('../scripts/ble-arm-wire-envelope.cjs');
 const envelopes=h.bleArmLogicWires.map((_,i)=>envelope(i,h.bleArmLogicProfiles[i],8));
 for(let i=0;i<10;i++){
  for(let a=0;a<=12;a+=3)for(let b=0;b<=12;b+=3){
   const arch=h.bleArmLogicCurve(i,[a,b]).curves[1];
   for(let n=0;n<=256;n++){const p=arch.getPoint(n/256),k=Math.min(255,n);assert(envelopes[i].slice(1,-1).slice(Math.max(0,k-1),k+2).some(box=>[0,1,2].every(axis=>p.getComponent(axis)>=box.lo[axis]&&p.getComponent(axis)<=box.hi[axis])),`Unbounded arch ${i}/${a}/${b}/${n}`);}
  }
  for(let j=0;j<i;j++)assert.equal(overlaps(envelopes[i],envelopes[j],1.15,1),0,`Jackets ${i}/${j}`);
 }
});
