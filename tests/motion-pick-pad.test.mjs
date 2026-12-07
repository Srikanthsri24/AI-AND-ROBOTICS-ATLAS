import{test}from'node:test';import assert from'node:assert/strict';import fs from'node:fs';import{createRequire}from'node:module';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2022}}).outputText,f);
const P=require('../src/data/motion-pick-pad.ts'),C=require('../src/data/motion-pick-controller.ts'),{mpuMounts}=require('../src/data/mpu6050-board.ts'),{Vector3,Quaternion}=require('three');
test('pad orientation preserves both source atan2 slopes rather than applying incompatible Euler tilts',()=>{
 for(const[p,r]of[[0,0],[25,0],[0,-25],[30,18],[-40,-20]]){
  const raw=C.motionRawForAngles(p,r),local=new Vector3(...P.motionPadGravity(raw)).normalize(),q=new Quaternion().setFromUnitVectors(local,new Vector3(0,1,0));
  const gravity=new Vector3(0,1,0).applyQuaternion(q.clone().invert());
  assert(Math.abs(Math.atan2(gravity.x,gravity.y)*180/Math.PI-p)<.01);
  assert(Math.abs(Math.atan2(-gravity.z,gravity.y)*180/Math.PI-r)<.01);
 }
});
test('every PCB mounting hole and switch leg has a corresponding support bore with clearance',()=>{
 assert.equal(P.motionPadHoles.length,18);
 for(const m of mpuMounts){const h=P.motionPadHoles.find(h=>h.x===m.x&&h.z===m.z-10);assert(h);assert(h.r>.9&&h.r<m.radius);}
 for(const b of P.motionPadButtons)for(const x of[-3.81,3.81])for(const z of[-2.54,2.54]){
  const h=P.motionPadHoles.find(h=>h.x===b.x+x&&h.z===b.z+z);assert(h);assert(h.r>Math.hypot(.32,.32));
 }
});
test('part labels are unique and explain this accelerometer-only project, not the balancing sketch',()=>{
 assert.equal(new Set(P.motionPadParts.map(p=>p.id)).size,P.motionPadParts.length);
 assert(P.motionPadParts.every(p=>!p.id.startsWith('balance-')));
 const sensor=P.motionPadParts.find(p=>p.id==='motion-pad-imu-U1');assert(sensor.description.includes('no gyro-rate fusion'));
 const text=P.motionPadParts.map(p=>p.description).join(' ');assert(!text.includes('imu.begin()'));assert(!text.includes('balancing sketch'));
});
