import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,esModuleInterop:true,resolveJsonModule:true}}).outputText,f);
const {mimicCableCurve}=require('../src/data/mimic-cable-curve.ts'),e=require('../src/data/mimic-hand-electrical.ts');
const {mimicServoX,mimicServoCase:s}=require('../src/data/mimic-hand-mechanics.ts');
test('rounded harness clears all five servo cases, flanges and mounting uprights',()=>{
 const boxes=[];
 for(let i=0;i<5;i++){
  const x=mimicServoX(i);
  if(i)assert(x-mimicServoX(i-1)>s.mountWidth+2,'Neighbouring mounting feet overlap');
  boxes.push({name:`case ${i}`,at:[x,s.y,180],size:[s.width,s.height,s.depth]},{name:`flange ${i}`,at:[x,32,180],size:[s.flangeWidth,2,13]},{name:`foot ${i}`,at:[x,7,180],size:[s.mountWidth,4,18]});
  for(const side of[-1,1])boxes.push({name:`upright ${i}/${side}`,at:[x+side*14,20,180],size:[3,22,12]});
 }
 for(const w of e.mimicWires){
  const curve=mimicCableCurve(w.points,Math.max(1,w.radius*4)),n=Math.ceil(curve.getLength()*3);
  for(let j=0;j<=n;j++){
   const p=curve.getPoint(j/n).toArray();
   for(const b of boxes){
    const distance=Math.hypot(...p.map((v,k)=>Math.max(0,Math.abs(v-b.at[k])-b.size[k]/2)));
    assert(distance>=w.radius-.01,`${w.id} enters ${b.name} at ${p.map(v=>v.toFixed(2))} (clearance ${distance.toFixed(2)} mm)`);
   }
  }
 }
});
test('all rounded wire curves retain physical endpoints, remain within route bounds and have continuous tangents',()=>{
 for(const w of [...e.mimicWires,{points:e.mimicUsbRoute,radius:2.1}]){
  const c=mimicCableCurve(w.points,Math.max(1,w.radius*4));
  assert.deepEqual(c.getPoint(0).toArray(),w.points[0]);assert.deepEqual(c.getPoint(1).toArray(),w.points.at(-1));
  for(let i=0;i<c.curves.length-1;i++){
   assert(c.curves[i].getPoint(1).distanceTo(c.curves[i+1].getPoint(0))<1e-8);
   assert(c.curves[i].getTangent(1).dot(c.curves[i+1].getTangent(0))>.99999);
  }
  const bounds=[0,1,2].map(k=>[Math.min(...w.points.map(p=>p[k])),Math.max(...w.points.map(p=>p[k]))]);
  for(let n=0;n<=200;n++)c.getPoint(n/200).toArray().forEach((v,k)=>assert(v>=bounds[k][0]-1e-8&&v<=bounds[k][1]+1e-8));
 }
});
test('USB-B plug aligns with the displayed official board socket and does not join the servo supply',()=>{
 assert(Math.abs(e.mimicUsbBFace[0]+188.48)<1e-8);assert(Math.abs(e.mimicUsbBFace[1]-16.3)<1e-8);assert(Math.abs(e.mimicUsbBFace[2]-118.57)<1e-8);
 assert.deepEqual(e.mimicUsbRoute[0],[-211,e.mimicUsbBFace[1],e.mimicUsbBFace[2]]);
 assert(e.mimicUsbRoute.every(p=>p[0]<-200));
 assert.throws(()=>mimicCableCurve([[0,0,0],[0,0,0]]),RangeError);
 assert.throws(()=>mimicCableCurve([[0,0,0],[1,0,0]],0),RangeError);
});
